import fs from 'fs';
import path from 'path';
import { prisma } from '@/lib/prisma';
import { decryptToken, encryptToken } from '@/lib/crypto';
import { enqueueJob } from '@/lib/queue-boss';
import { notifyPublishFailureAlert } from '@/lib/alerts';
import { buildSaveMagnetCarousel } from '@/lib/visual-engine';
import { uploadToR2 } from '@/lib/r2';
import { dispatchLiveDropCoachPing } from './engagement-coach';

export interface LinkedInPublishResult {
  success: boolean;
  postUrn?: string;
  orgPostUrn?: string;
  commentUrn?: string;
  error?: string;
}

/**
 * Robust helper to load binary buffers from remote HTTPS URLs, local disk paths, or base64 data URIs.
 */
async function resolveMediaBuffer(mediaUrl: string): Promise<Buffer> {
  if (mediaUrl.startsWith('http://') || mediaUrl.startsWith('https://')) {
    const res = await fetch(mediaUrl);
    if (!res.ok) throw new Error(`Failed to fetch media from URL (${res.status}): ${mediaUrl}`);
    const arrayBuf = await res.arrayBuffer();
    return Buffer.from(arrayBuf);
  }
  if (mediaUrl.startsWith('data:')) {
    const base64Data = mediaUrl.split(',')[1];
    return Buffer.from(base64Data, 'base64');
  }
  const cleanPath = mediaUrl.replace(/^\/+/, '');
  const candidatePaths = [
    path.isAbsolute(mediaUrl) ? mediaUrl : null,
    path.join(process.cwd(), 'public', cleanPath),
    path.join(/*turbopackIgnore: true*/ process.cwd(), cleanPath),
  ].filter(Boolean) as string[];

  for (const p of candidatePaths) {
    if (fs.existsSync(p)) {
      return fs.readFileSync(p);
    }
  }
  throw new Error(`Local media file not found: ${mediaUrl}`);
}

/**
 * Verifies that an uploaded media asset (PDF document or image) has finished
 * processing on LinkedIn before attempting to publish the post.
 * If pollable, polls until status === 'AVAILABLE'. If not pollable, waits a short
 * grace period (2.5s) to eliminate LinkedIn 422 "Media not ready" race conditions.
 */
async function waitForLinkedInMediaReadiness(params: {
  accessToken: string;
  mediaUrn: string;
  maxAttempts?: number;
  pollIntervalMs?: number;
}): Promise<void> {
  const { accessToken, mediaUrn, maxAttempts = 6, pollIntervalMs = 1500 } = params;
  const isDoc = mediaUrn.startsWith('urn:li:document:');
  const endpoint = isDoc ? 'documents' : 'images';
  const encodedUrn = encodeURIComponent(mediaUrn);

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(`https://api.linkedin.com/rest/${endpoint}/${encodedUrn}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'LinkedIn-Version': '202604',
          'X-Restli-Protocol-Version': '2.0.0',
        },
      });

      if (res.ok) {
        const data = await res.json();
        const status = data.status || data.processingStatus;
        if (status === 'AVAILABLE') {
          console.log(`[LinkedIn Publisher] Media ${mediaUrn} confirmed AVAILABLE on attempt ${attempt}.`);
          return;
        }
        if (status === 'FAILED') {
          throw new Error(`LinkedIn reported media processing failed for ${mediaUrn}: ${JSON.stringify(data)}`);
        }
        console.log(`[LinkedIn Publisher] Media ${mediaUrn} status is "${status}". Waiting ${pollIntervalMs}ms...`);
      } else if (res.status === 403 || res.status === 404) {
        // Certain personal profile tokens do not allow direct GET /rest/documents.
        // Wait a safe grace delay for LinkedIn's background transcode/render worker to finish.
        console.log(`[LinkedIn Publisher] Direct status check returned ${res.status}. Applying 2.5s safe processing grace buffer.`);
        await new Promise((r) => setTimeout(r, 2500));
        return;
      }
    } catch (err: any) {
      if (err.message && err.message.includes('media processing failed')) {
        throw err;
      }
      console.warn(`[LinkedIn Publisher] Status check notice (attempt ${attempt}):`, err?.message || err);
    }

    if (attempt < maxAttempts) {
      await new Promise((r) => setTimeout(r, pollIntervalMs));
    }
  }

  console.log(`[LinkedIn Publisher] Polling complete for ${mediaUrn}. Proceeding with post creation.`);
}

/**
 * Validates and proactively auto-refreshes LinkedIn access tokens nearing expiry
 * using the programmatic refresh token stored in user.autopilotConfig.
 */
async function getOrRefreshLinkedInToken(user: any): Promise<string | null> {
  if (!user.linkedinAccessToken) return null;

  const expiry = user.linkedinTokenExpiry ? new Date(user.linkedinTokenExpiry) : null;
  const isExpiredOrNear = expiry ? (expiry.getTime() - Date.now() < 24 * 3600 * 1000) : false; // within 24 hours

  const cfg = (user.autopilotConfig as any) || {};
  const encryptedRefresh = cfg.linkedinRefreshToken;

  if (isExpiredOrNear && encryptedRefresh) {
    try {
      const refreshToken = decryptToken(encryptedRefresh);
      const clientId = process.env.LINKEDIN_CLIENT_ID;
      const clientSecret = process.env.LINKEDIN_CLIENT_SECRET;

      if (clientId && clientSecret && refreshToken) {
        console.log(`[LinkedIn Token Refresh] Proactively refreshing nearing/expired token for ${user.email}...`);
        const tokenRes = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            grant_type: 'refresh_token',
            refresh_token: refreshToken,
            client_id: clientId,
            client_secret: clientSecret,
          }),
        });

        if (tokenRes.ok) {
          const tokenData = await tokenRes.json();
          const newAccessToken = tokenData.access_token;
          const expiresIn = tokenData.expires_in || 5184000;
          const newRefreshToken = tokenData.refresh_token || refreshToken;
          const newExpiry = new Date(Date.now() + expiresIn * 1000);

          await prisma.user.update({
            where: { id: user.id },
            data: {
              linkedinAccessToken: encryptToken(newAccessToken),
              linkedinTokenExpiry: newExpiry,
              autopilotConfig: {
                ...cfg,
                linkedinRefreshToken: encryptToken(newRefreshToken),
              },
            },
          });
          console.log(`[LinkedIn Token Refresh] Successfully rotated access token for ${user.email}.`);
          return newAccessToken;
        } else {
          console.warn(`[LinkedIn Token Refresh] Refresh call failed: ${await tokenRes.text()}`);
        }
      }
    } catch (refreshErr) {
      console.warn('[LinkedIn Token Refresh] Exception during token refresh:', refreshErr);
    }
  }

  // If expired and could not refresh
  if (expiry && expiry.getTime() < Date.now()) {
    return null;
  }

  return decryptToken(user.linkedinAccessToken);
}

/**
 * Uploads media (PDF Carousel or Image) to LinkedIn REST API for a specific author owner URN.
 */
async function uploadMediaForAuthor(params: {
  accessToken: string;
  ownerUrn: string;
  isCarouselPdf: boolean;
  pdfBuffer: Buffer | null;
  imgBuffer: Buffer | null;
}): Promise<string> {
  const { accessToken, ownerUrn, isCarouselPdf, pdfBuffer, imgBuffer } = params;

  if (isCarouselPdf) {
    if (!pdfBuffer) {
      throw new Error('Cannot upload document: Missing PDF buffer.');
    }

    const initRes = await fetch('https://api.linkedin.com/rest/documents?action=initializeUpload', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'LinkedIn-Version': '202604',
        'X-Restli-Protocol-Version': '2.0.0',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        initializeUploadRequest: { owner: ownerUrn },
      }),
    });

    if (!initRes.ok) {
      const errBody = await initRes.text();
      if (initRes.status === 403 && ownerUrn.startsWith('urn:li:organization:')) {
        throw new Error(
          `LinkedIn Company Page Permission Required (403): Your account does not have permission to upload documents to ${ownerUrn}. LinkedIn requires 'w_organization_social' permission and Organization Administrator access. You can copy this post and download the PDF carousel for 1-click manual upload, or publish to your Personal Profile.`
        );
      }
      throw new Error(`LinkedIn documents initializeUpload failed (${initRes.status}) for ${ownerUrn}: ${errBody}`);
    }

    const initData = await initRes.json();
    const uploadUrl = initData.value?.uploadUrl;
    const documentUrn = initData.value?.document;

    if (!uploadUrl || !documentUrn) {
      throw new Error('LinkedIn initializeUpload response missing uploadUrl or document URN.');
    }

    // Pre-signed PUT: NEVER pass Authorization header!
    const putRes = await fetch(uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/pdf' },
      body: new Uint8Array(pdfBuffer),
    });

    if (!putRes.ok) {
      throw new Error(`Pre-signed PUT document upload failed (${putRes.status}): ${await putRes.text()}`);
    }

    // Two-Phase Asynchronous Media Verification Handshake
    await waitForLinkedInMediaReadiness({
      accessToken,
      mediaUrn: documentUrn,
    });

    return documentUrn;
  } else {
    if (!imgBuffer) {
      throw new Error('Cannot upload image: Missing image buffer.');
    }

    const initRes = await fetch('https://api.linkedin.com/rest/images?action=initializeUpload', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'LinkedIn-Version': '202604',
        'X-Restli-Protocol-Version': '2.0.0',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        initializeUploadRequest: { owner: ownerUrn },
      }),
    });

    if (!initRes.ok) {
      throw new Error(`LinkedIn image initializeUpload failed: ${await initRes.text()}`);
    }

    const initData = await initRes.json();
    const uploadUrl = initData.value?.uploadUrl;
    const imageUrn = initData.value?.image;

    if (!uploadUrl || !imageUrn) {
      throw new Error('LinkedIn image initializeUpload response missing uploadUrl or image URN.');
    }

    const putRes = await fetch(uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': 'image/png' },
      body: new Uint8Array(imgBuffer),
    });

    if (!putRes.ok) {
      throw new Error(`Pre-signed image PUT upload failed (${putRes.status}): ${await putRes.text()}`);
    }

    // Two-Phase Asynchronous Media Verification Handshake
    await waitForLinkedInMediaReadiness({
      accessToken,
      mediaUrn: imageUrn,
    });

    return imageUrn;
  }
}

/**
 * Creates a LinkedIn Post for an author URN (Personal Profile or Company Page).
 */
async function createLinkedInPostForAuthor(params: {
  accessToken: string;
  authorUrn: string;
  commentary: string;
  mediaUrn?: string;
  isCarouselPdf: boolean;
}): Promise<string> {
  const { accessToken, authorUrn, commentary, mediaUrn, isCarouselPdf } = params;

  const postPayload = {
    author: authorUrn,
    commentary,
    visibility: 'PUBLIC',
    distribution: {
      feedDistribution: 'MAIN_FEED',
      targetEntities: [],
      thirdPartyDistributionChannels: [],
    },
    content: mediaUrn
      ? {
          media: {
            id: mediaUrn,
            title: isCarouselPdf ? 'Swipe to read →' : 'Editorial Illustration',
          },
        }
      : undefined,
    lifecycleState: 'PUBLISHED',
    isReshareDisabledByAuthor: false,
  };

  const createPostRes = await fetch('https://api.linkedin.com/rest/posts', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'LinkedIn-Version': '202604',
      'X-Restli-Protocol-Version': '2.0.0',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(postPayload),
  });

  if (!createPostRes.ok) {
    const errText = await createPostRes.text();
    if (createPostRes.status === 403 && authorUrn.startsWith('urn:li:organization:')) {
      throw new Error(
        `LinkedIn Company Page Permission Required (403): Your account lacks direct publish permission for ${authorUrn}. LinkedIn requires 'w_organization_social' scope and Organization Administrator rights.`
      );
    }
    throw new Error(`LinkedIn /rest/posts failed (${createPostRes.status}) for ${authorUrn}: ${errText}`);
  }

  const postUrn = createPostRes.headers.get('x-restli-id') || `urn:li:share:${Date.now()}`;
  return postUrn;
}

/**
 * Publishes an approved post to LinkedIn REST API:
 * Supports Dual-Engine Destination Routing:
 * - PERSONAL: Publishes to Personal Profile (urn:li:person:...)
 * - ORGANIZATION: Publishes to Company Page (urn:li:organization:...)
 * - BOTH: Publishes to Company Page first, then Personal Profile
 *
 * Enforces Zero-Failure Self-Healing & Strict Brand Protection Gate:
 * Never silently degrades a Carousel PDF post into a naked text-only post!
 */
export async function publishApprovedPostToLinkedIn(postId: string): Promise<LinkedInPublishResult> {
  // 1. Atomic state transition to prevent double publishing
  const lock = await prisma.post.updateMany({
    where: {
      id: postId,
      status: 'APPROVED',
    },
    data: {
      status: 'PUBLISHING',
    },
  });

  if (lock.count !== 1) {
    return {
      success: false,
      error: 'Conflict or post already published/not approved.',
    };
  }

  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: { user: true },
  });

  if (!post || !post.user.linkedinAccessToken) {
    await prisma.post.update({
      where: { id: postId },
      data: { status: 'FAILED', errorMessage: 'Missing LinkedIn Access Token' },
    });
    return { success: false, error: 'User has no LinkedIn Access Token linked.' };
  }

  // Obtain fresh or valid access token (proactively refreshing if nearing expiry)
  const accessToken = await getOrRefreshLinkedInToken(post.user);
  if (!accessToken) {
    const expiredMsg = 'LinkedIn Access Token has expired. Please re-authenticate your LinkedIn account.';
    await prisma.post.update({
      where: { id: postId },
      data: { status: 'FAILED', errorMessage: expiredMsg },
    });
    return { success: false, error: expiredMsg };
  }
  const memberId = post.user.linkedinMemberId || 'dummy_member';
  const personAuthorUrn = `urn:li:person:${memberId}`;

  // Destination Resolution: PERSONAL, ORGANIZATION, or BOTH
  const targetType: 'PERSONAL' | 'ORGANIZATION' | 'BOTH' =
    ((post as any).linkedinTargetType as any) ||
    ((post.user as any).linkedinTargetMode as any) ||
    'PERSONAL';

  const rawOrgId =
    (post as any).linkedinOrgId ||
    (post.user as any).linkedinOrgId ||
    null;

  const cleanOrgId = rawOrgId
    ? String(rawOrgId).replace(/^urn:li:organization:/i, '').replace(/https?:\/\/(?:www\.)?linkedin\.com\/company\/([^\/?#]+).*/i, '$1').trim()
    : null;

  const orgAuthorUrn = cleanOrgId ? `urn:li:organization:${cleanOrgId}` : null;

  // Validate Organization ID requirement - Graceful 2-way fallback if missing
  let effectiveTargetType = targetType;
  if ((targetType === 'ORGANIZATION' || targetType === 'BOTH') && !orgAuthorUrn) {
    console.warn(`[LinkedIn Publisher] No Organization ID configured for post ${postId}. Routing to Personal Profile via 2-Way Company Distribution flow.`);
    effectiveTargetType = 'PERSONAL';
  }

  // Check for dummy credentials for safe testing/offline development
  const isDummy =
    accessToken.includes('dummy') ||
    accessToken.startsWith('AQEDAT_example') ||
    post.user.linkedinAccessToken.includes('dummy');

  if (isDummy) {
    const mockPersonalPostUrn = `urn:li:share:dummy_person_${Date.now()}`;
    const mockOrgPostUrn = `urn:li:share:dummy_org_${Date.now()}`;

    const finalPersonalUrn = targetType === 'ORGANIZATION' ? null : mockPersonalPostUrn;
    const finalOrgUrn = (targetType === 'ORGANIZATION' || targetType === 'BOTH') ? mockOrgPostUrn : null;

    await prisma.post.update({
      where: { id: postId },
      data: {
        status: 'PUBLISHED',
        publishedAt: new Date(),
        linkedinPostUrn: finalPersonalUrn || finalOrgUrn,
        linkedinOrgPostUrn: finalOrgUrn,
      } as any,
    });

    if (post.firstCommentText) {
      await enqueueJob(
        'publish-first-comment',
        { postId, postUrn: finalPersonalUrn || finalOrgUrn, commentText: post.firstCommentText },
        { startAfter: 60, singletonKey: `comment-${postId}` }
      );
    }

    return {
      success: true,
      postUrn: finalPersonalUrn || undefined,
      orgPostUrn: finalOrgUrn || undefined,
    };
  }

  try {
    const isCarouselPdf =
      post.mediaType === 'CAROUSEL_PDF' ||
      (post.carouselSlides && post.mediaType !== 'IMAGE_PNG' && post.mediaType !== 'NONE');

    let pdfBuffer: Buffer | null = null;
    let imgBuffer: Buffer | null = null;

    // 2. Binary Media Preparation (PDF Carousel)
    if (isCarouselPdf) {
      // Step A: Attempt to load from existing publishMediaUrl
      if (post.publishMediaUrl) {
        try {
          pdfBuffer = await resolveMediaBuffer(post.publishMediaUrl);
        } catch (bufErr) {
          console.warn(`[LinkedIn Publisher] Could not resolve existing publishMediaUrl (${post.publishMediaUrl}):`, bufErr);
        }
      }

      // Step B: Zero-failure self-healing: If buffer is missing but carouselSlides exist, render on-the-fly!
      if (!pdfBuffer && post.carouselSlides) {
        try {
          console.log(`[LinkedIn Publisher] On-the-fly self-healing: Rendering 5-slide PDF carousel for post ${postId}...`);
          const rawSlides = post.carouselSlides;
          const slidesArray = Array.isArray(rawSlides)
            ? rawSlides
            : Array.isArray((rawSlides as any).slides)
            ? (rawSlides as any).slides
            : [];

          if (slidesArray.length > 0) {
            const carouselPayload = {
              title: (rawSlides as any).title || post.finalText.slice(0, 60),
              authorName: post.user.name || 'Founder',
              authorHandle: post.user.xUsername ? `@${post.user.xUsername}` : '@founder',
              authorAvatarUrl: post.user.avatarUrl || (post.user as any).image || undefined,
              companyLogoUrl: post.user.companyLogoUrl || undefined,
              logoPlacement: post.user.logoPlacement || 'TOP_LEFT',
              slides: slidesArray,
              themeId: (rawSlides as any).themeId || 'THEME_SLATE_DEFAULT',
              themeColor: (rawSlides as any).themeColor || '#0A66C2',
              coverBackgroundImageUrl: (rawSlides as any).coverBackgroundImageUrl || undefined,
            };

            const { coverPng, carouselPdf } = await buildSaveMagnetCarousel(carouselPayload);
            pdfBuffer = carouselPdf;

            // Persist back to storage so the post record is healed permanently in DB
            const timestamp = Date.now();
            const coverKey = `posts/${post.userId}/${timestamp}_healed_cover.png`;
            const pdfKey = `posts/${post.userId}/${timestamp}_healed_carousel.pdf`;
            const healedCoverUrl = await uploadToR2(coverKey, coverPng, 'image/png');
            const healedPdfUrl = await uploadToR2(pdfKey, carouselPdf, 'application/pdf');

            await prisma.post.update({
              where: { id: postId },
              data: {
                publishMediaUrl: healedPdfUrl,
                previewImageUrl: healedCoverUrl,
                mediaType: 'CAROUSEL_PDF',
              },
            });
            console.log(`[LinkedIn Publisher] Successfully healed and persisted PDF carousel: ${healedPdfUrl}`);
          }
        } catch (healErr) {
          console.error(`[LinkedIn Publisher] On-the-fly carousel rendering error, falling back to vector PDF:`, healErr);
          try {
            const { generateCarouselPdf } = await import('@/lib/carousel-pdf');
            const vectorPdf = await generateCarouselPdf(post as any);
            pdfBuffer = Buffer.from(vectorPdf);
          } catch (vecErr) {
            console.error(`[LinkedIn Publisher] Vector PDF fallback failed:`, vecErr);
          }
        }
      }

      // STRICT SAFETY GATE: Never silently post naked text when the user expected a Carousel PDF!
      if (!pdfBuffer) {
        throw new Error(
          'Cannot publish CAROUSEL_PDF: The 5-slide PDF document could not be resolved or generated. Publishing aborted to protect your brand from a naked text-only post without the carousel.'
        );
      }
    } else if (post.mediaType === 'IMAGE_PNG') {
      const targetUrl = post.publishMediaUrl || post.previewImageUrl || post.xMediaUrl;
      if (targetUrl) {
        try {
          imgBuffer = await resolveMediaBuffer(targetUrl);
        } catch (imgErr) {
          console.warn(`[LinkedIn Publisher] Could not resolve image buffer from ${targetUrl}:`, imgErr);
        }
      }

      if (!imgBuffer) {
        // Zero-failure on-the-fly editorial image synthesis
        try {
          const { generateCustomAiImageBuffer } = await import('@/lib/ai-image');
          const generated = await generateCustomAiImageBuffer(post.finalText);
          imgBuffer = generated.buffer;
        } catch (imgGenErr) {
          console.warn('[LinkedIn Publisher] On-the-fly image generation failed:', imgGenErr);
        }
      }
    }

    // 3. Execution based on Target Destination
    let personalPostUrn: string | undefined;
    let orgPostUrn: string | undefined;

    const hasCarouselPdf = Boolean(isCarouselPdf);

    if (effectiveTargetType === 'ORGANIZATION') {
      console.log(`[LinkedIn Publisher] Publishing to Company Page: ${orgAuthorUrn}`);
      try {
        const orgMediaUrn = hasCarouselPdf || post.mediaType === 'IMAGE_PNG'
          ? await uploadMediaForAuthor({ accessToken, ownerUrn: orgAuthorUrn!, isCarouselPdf: hasCarouselPdf, pdfBuffer, imgBuffer })
          : undefined;

        orgPostUrn = await createLinkedInPostForAuthor({
          accessToken,
          authorUrn: orgAuthorUrn!,
          commentary: post.finalText,
          mediaUrn: orgMediaUrn,
          isCarouselPdf: hasCarouselPdf,
        });

        await prisma.post.update({
          where: { id: postId },
          data: {
            status: 'PUBLISHED',
            publishedAt: new Date(),
            linkedinPostUrn: orgPostUrn,
            linkedinOrgPostUrn: orgPostUrn,
          } as any,
        });
      } catch (orgErr: any) {
        console.warn(`[LinkedIn Publisher] Direct Organization publish failed (requires enterprise Community Management API):`, orgErr?.message || orgErr);
        console.log(`[LinkedIn Publisher] Executing Way 1: Safely routing to Personal Profile so founder can 1-tap repost to Company Page...`);
        
        const personMediaUrn = hasCarouselPdf || post.mediaType === 'IMAGE_PNG'
          ? await uploadMediaForAuthor({ accessToken, ownerUrn: personAuthorUrn, isCarouselPdf: hasCarouselPdf, pdfBuffer, imgBuffer })
          : undefined;

        personalPostUrn = await createLinkedInPostForAuthor({
          accessToken,
          authorUrn: personAuthorUrn,
          commentary: post.finalText,
          mediaUrn: personMediaUrn,
          isCarouselPdf: hasCarouselPdf,
        });

        await prisma.post.update({
          where: { id: postId },
          data: {
            status: 'PUBLISHED',
            publishedAt: new Date(),
            linkedinPostUrn: personalPostUrn,
            errorMessage: 'Note: Published to Personal Profile (1-tap repost to Company Page on LinkedIn)',
          } as any,
        });
      }
    } else if (effectiveTargetType === 'PERSONAL') {
      console.log(`[LinkedIn Publisher] Publishing to Personal Profile: ${personAuthorUrn}`);
      const personMediaUrn = hasCarouselPdf || post.mediaType === 'IMAGE_PNG'
        ? await uploadMediaForAuthor({ accessToken, ownerUrn: personAuthorUrn, isCarouselPdf: hasCarouselPdf, pdfBuffer, imgBuffer })
        : undefined;

      personalPostUrn = await createLinkedInPostForAuthor({
        accessToken,
        authorUrn: personAuthorUrn,
        commentary: post.finalText,
        mediaUrn: personMediaUrn,
        isCarouselPdf: hasCarouselPdf,
      });

      await prisma.post.update({
        where: { id: postId },
        data: {
          status: 'PUBLISHED',
          publishedAt: new Date(),
          linkedinPostUrn: personalPostUrn,
        } as any,
      });
    } else if (effectiveTargetType === 'BOTH') {
      console.log(`[LinkedIn Publisher] Dual-Publishing to Company Page (${orgAuthorUrn}) AND Personal Profile (${personAuthorUrn})...`);
      let orgErrorSummary = '';

      // 1. Publish to Organization (Isolated try-catch)
      try {
        const orgMediaUrn = hasCarouselPdf || post.mediaType === 'IMAGE_PNG'
          ? await uploadMediaForAuthor({ accessToken, ownerUrn: orgAuthorUrn!, isCarouselPdf: hasCarouselPdf, pdfBuffer, imgBuffer })
          : undefined;

        orgPostUrn = await createLinkedInPostForAuthor({
          accessToken,
          authorUrn: orgAuthorUrn!,
          commentary: post.finalText,
          mediaUrn: orgMediaUrn,
          isCarouselPdf: hasCarouselPdf,
        });
      } catch (orgErr: any) {
        console.warn('[LinkedIn Publisher] Company Page publish failed in BOTH mode:', orgErr);
        orgErrorSummary = orgErr instanceof Error ? orgErr.message : String(orgErr);
      }

      // 2. Publish to Personal Profile (Always attempted)
      try {
        const personMediaUrn = hasCarouselPdf || post.mediaType === 'IMAGE_PNG'
          ? await uploadMediaForAuthor({ accessToken, ownerUrn: personAuthorUrn, isCarouselPdf: hasCarouselPdf, pdfBuffer, imgBuffer })
          : undefined;

        personalPostUrn = await createLinkedInPostForAuthor({
          accessToken,
          authorUrn: personAuthorUrn,
          commentary: post.finalText,
          mediaUrn: personMediaUrn,
          isCarouselPdf: hasCarouselPdf,
        });
      } catch (personErr: any) {
        console.error('[LinkedIn Publisher] Personal Profile publish failed in BOTH mode:', personErr);
        // If both failed, throw error
        if (!orgPostUrn) {
          throw personErr;
        }
      }

      const anyPublished = Boolean(personalPostUrn || orgPostUrn);

      await prisma.post.update({
        where: { id: postId },
        data: {
          status: anyPublished ? 'PUBLISHED' : 'FAILED',
          publishedAt: anyPublished ? new Date() : undefined,
          linkedinPostUrn: personalPostUrn,
          linkedinOrgPostUrn: orgPostUrn,
          errorMessage: orgErrorSummary ? `Company Page note: ${orgErrorSummary}` : null,
        } as any,
      });
    }

    const primaryPostUrn = personalPostUrn || orgPostUrn;

    // 4. Schedule 60-Second Delayed First Comment
    if (post.firstCommentText && primaryPostUrn) {
      await enqueueJob(
        'publish-first-comment',
        { postId, postUrn: primaryPostUrn, commentText: post.firstCommentText },
        { startAfter: 60, singletonKey: `comment-${postId}` }
      );
    }

    // 4.5. Golden 60-Minute Coach: Fire Immediate T+0m Live URL Drop
    const liveLinkedInUrl = primaryPostUrn ? `https://www.linkedin.com/feed/update/${primaryPostUrn}/` : undefined;
    await dispatchLiveDropCoachPing(postId, liveLinkedInUrl).catch((err) =>
      console.warn('[LinkedIn Publisher] Engagement Coach T+0m drop error:', err)
    );

    // 5. Schedule 8-Hour Post Reactivation Coach Ping (T+8h)
    if (post.user.telegramChatId && primaryPostUrn) {
      await enqueueJob(
        'golden-hour-coach',
        {
          chatId: post.user.telegramChatId.toString(),
          postId,
          postUrn: primaryPostUrn,
          type: 'REACTIVATION_8H',
        },
        { startAfter: 8 * 3600, singletonKey: `reactivate-${postId}` }
      );
    }

    return {
      success: true,
      postUrn: personalPostUrn,
      orgPostUrn,
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    await prisma.post.update({
      where: { id: postId },
      data: {
        status: 'FAILED',
        errorMessage: errorMsg,
      },
    });

    // Proactively dispatch instant alert to founder & admin
    if (post && post.user) {
      await notifyPublishFailureAlert({
        userId: post.userId,
        postId,
        service: 'LINKEDIN_PUBLISHER',
        error: err,
        headline: post.finalText?.slice(0, 70),
        userChatId: post.user.telegramChatId || undefined,
      });
    }

    return { success: false, error: errorMsg };
  }
}
