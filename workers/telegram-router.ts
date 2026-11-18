import { executeAutopilotDraftPipeline, AutopilotConfig } from '@/lib/agents/autopilot';
import { prisma } from '@/lib/prisma';
import { tgApi, escapeHtml, buildApprovalKeyboard } from '@/lib/telegram';
import { runFullDraftAndApprovalPipeline } from '@/lib/agents/writer';
import { executeWithGroqFallback } from '@/lib/ai-providers';
import { getHolidaysForRegion, buildFestivePrompt, FestiveHoliday } from '@/lib/festive-engine';
import { generateCustomAiImage } from '@/lib/ai-image';
import { buildSaveMagnetCarousel } from '@/lib/visual-engine';
import { uploadToR2 } from '@/lib/r2';
import { getSatoriTheme } from '@/lib/constants/satori-themes';
import { publishApprovedPostToLinkedIn } from '@/workers/linkedin-publisher';
import { publishXPostOrThread } from '@/workers/x-publisher';
import { enqueueJob } from '@/lib/queue-boss';
import { inspectAndSanitizeInput } from '@/lib/security/prompt-guard';
import { checkUserGenerationLimit } from '@/lib/tier-limits';

export interface TelegramUpdate {
  update_id: number;
  message?: {
    message_id: number;
    from?: { id: number; username?: string; first_name?: string };
    chat: { id: number };
    text?: string;
    caption?: string;
    photo?: Array<{ file_id: string; file_unique_id: string; width: number; height: number; file_size?: number }>;
    voice?: { file_id: string; duration: number };
    audio?: { file_id: string };
    reply_to_message?: { message_id: number; text?: string };
  };
  callback_query?: {
    id: string;
    from: { id: number };
    message?: { message_id: number; chat: { id: number } };
    data: string;
  };
}

/**
 * Canonicalizes common phonetic drifts from Whisper for developer tools and founder entities.
 */
export function canonicalizeTranscriptionEntities(text: string): string {
  const ENTITY_CANONICAL_MAP: [RegExp, string][] = [
    [/\b(superbase|super\s*base)\b/gi, 'Supabase'],
    [/\b(pgboss|pg\s*boss|pg_boss)\b/gi, 'pg-boss'],
    [/\b(pgbouncer|pg\s*bouncer)\b/gi, 'PgBouncer'],
    [/\b(posthog|post\s*hog)\b/gi, 'PostHog'],
    [/\b(hubspot|hub\s*spot)\b/gi, 'HubSpot'],
    [/\b(pine\s*cone)\b/gi, 'Pinecone'],
    [/\b(satori)\b/gi, 'Satori'],
    [/\b(voicespread|vocalo|vok\s*velo)\b/gi, 'VoiceSpread'],
    [/\b(stateengine|state\s*engine)\b/gi, 'state engine'],
    [/\b(clickhouse|click\s*house)\b/gi, 'ClickHouse'],
    [/\b(bigquery|big\s*query)\b/gi, 'BigQuery'],
    [/\b(a\s*p\s*[-–]?\s*bills?)\b/gi, 'API bills'],
    [/\b(a\s*p\s*[-–]?\s*i)\b/gi, 'API'],
  ];

  let cleaned = text;
  for (const [pattern, canonical] of ENTITY_CANONICAL_MAP) {
    cleaned = cleaned.replace(pattern, canonical);
  }
  return cleaned;
}

/**
 * Transcribes audio via Groq Cloud Whisper API (whisper-large-v3-turbo, temperature: 0)
 */
export async function transcribeVoiceWithGroq(fileUrlOrBuffer: string | Buffer): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  const isDummy = !apiKey || apiKey.startsWith('gsk_dummy') || apiKey.includes('dummy');

  if (isDummy) {
    // Deterministic simulation for tests
    return 'Premature abstraction kills velocity. Founders should write raw SQL and build monolithic workflows before touching Kubernetes.';
  }

  // Convert buffer to Blob/File for OpenAI SDK
  const isMp3 = Buffer.isBuffer(fileUrlOrBuffer) && (
    (fileUrlOrBuffer.length > 3 && fileUrlOrBuffer[0] === 0x49 && fileUrlOrBuffer[1] === 0x44 && fileUrlOrBuffer[2] === 0x33) ||
    (fileUrlOrBuffer.length > 2 && fileUrlOrBuffer[0] === 0xff && (fileUrlOrBuffer[1] & 0xe0) === 0xe0)
  );
  const fileName = isMp3 ? 'voice.mp3' : 'voice.ogg';
  const mimeType = isMp3 ? 'audio/mp3' : 'audio/ogg';

  const file = Buffer.isBuffer(fileUrlOrBuffer)
    ? new File([new Uint8Array(fileUrlOrBuffer)], fileName, { type: mimeType })
    : (await fetch(fileUrlOrBuffer).then((r) => r.blob())) as unknown as File;

  return await executeWithGroqFallback(async (groq) => {
    const transcription = await groq.audio.transcriptions.create({
      file,
      model: 'whisper-large-v3-turbo',
      prompt: 'Discussion regarding VoiceSpread, Supabase, Postgres, pg-boss, Satori, Next.js, B2B SaaS, MRR, Redis, Pinecone, Celery, PgBouncer, HubSpot, PostHog, Loom.',
      temperature: 0,
    });
    return canonicalizeTranscriptionEntities(transcription.text);
  });
}

/**
 * Handles incoming Telegram updates from the pg-boss queue.
 */
export async function processTelegramUpdate(update: TelegramUpdate): Promise<{ processed: boolean; action: string }> {
  // --------------------------------------------------------------------------
  // 1. Process Callback Query (Inline Keyboard Buttons)
  // --------------------------------------------------------------------------
  if (update.callback_query) {
    const { from, data, message } = update.callback_query;
    const telegramChatId = message ? BigInt(message.chat.id) : BigInt(from.id);

    // Verify user ownership to prevent IDOR attacks
    const user = await prisma.user.findFirst({
      where: { telegramChatId },
    });

    if (!user) {
      return { processed: false, action: 'UNAUTHORIZED_CHAT' };
    }

    // A. Archetype Toggle: v:A:<postId>, v:B:<postId>, v:C:<postId>
    if (data.startsWith('v:')) {
      const parts = data.split(':');
      const versionKey = parts[1] as 'A' | 'B' | 'C';
      const postId = parts[2];

      const post = await prisma.post.findFirst({
        where: { id: postId, userId: user.id },
      });

      if (!post) return { processed: false, action: 'POST_NOT_FOUND' };

      const archetypeMap = {
        A: { archetype: 'CONTRARIAN' as const, text: post.versionA },
        B: { archetype: 'STORY' as const, text: post.versionB },
        C: { archetype: 'PLAYBOOK' as const, text: post.versionC },
      };

      const selected = archetypeMap[versionKey];
      await prisma.post.update({
        where: { id: postId },
        data: {
          selectedArchetype: selected.archetype,
          finalText: selected.text,
        },
      });

      // Update message buttons and text in-place without re-sending
      if (message?.message_id) {
        const updatedKeyboard = buildApprovalKeyboard(post.id, versionKey, post.mediaType as any);
        const badgeMap = {
          A: '[📢 TOF: Contrarian Reach]',
          B: '[🔥 TOF/BOF: Founder Story]',
          C: '[🧠 MOF: High-Save Playbook]',
        };
        const activeBadge = badgeMap[versionKey] || '[POST]';
        const msgText = `<b>🚀 LinkedIn Post Ready</b> <code>${activeBadge}</code>\n\n${escapeHtml(selected.text)}\n\n<i>💡 Tip: Tap A, B, or C to switch archetypes or 🚀 to publish.</i>`;

        await tgApi('editMessageText', {
          chat_id: telegramChatId.toString(),
          message_id: message.message_id,
          text: msgText,
          parse_mode: 'HTML',
          reply_markup: {
            inline_keyboard: updatedKeyboard,
          },
          ...(post.previewImageUrl
            ? {
              link_preview_options: {
                url: post.previewImageUrl,
                prefer_large_media: true,
                show_above_text: true,
              },
            }
            : {}),
        }).catch(() => { });
      }

      return { processed: true, action: `TOGGLED_VERSION_${versionKey}` };
    }

    // B. Approve LinkedIn Post: ap:<postId>
    if (data.startsWith('ap:')) {
      const postId = data.split(':')[1];

      // Atomic state transition with status precondition
      const result = await prisma.post.updateMany({
        where: {
          id: postId,
          userId: user.id,
          status: 'PENDING_APPROVAL',
        },
        data: {
          status: 'APPROVED',
          scheduledAt: new Date(),
        },
      });

      if (result.count === 1) {
        // Attempt immediate LinkedIn publication if connected
        if (user.linkedinMemberId && user.linkedinAccessToken) {
          try {
            const liResult = await publishApprovedPostToLinkedIn(postId);
            if (liResult.success) {
              const destLabel = liResult.orgPostUrn && liResult.postUrn
                ? 'Both Personal Profile & Company Page'
                : liResult.orgPostUrn
                  ? 'LinkedIn Company Page'
                  : 'Personal LinkedIn Profile';

              const urnDetails = liResult.orgPostUrn && liResult.postUrn
                ? `Personal: <code>${liResult.postUrn}</code>\nCompany: <code>${liResult.orgPostUrn}</code>`
                : `URN: <code>${liResult.orgPostUrn || liResult.postUrn}</code>`;

              const repostPrompt = liResult.postUrn
                ? `\n\n🏢 <b>Company Repost:</b>\n<a href="https://www.linkedin.com/feed/update/${liResult.postUrn}/">Tap here to Repost on Company Page</a>`
                : '';

              await tgApi('sendMessage', {
                chat_id: telegramChatId.toString(),
                text: `✅ <b>Post Published to ${destLabel}!</b>\n\n${urnDetails}${repostPrompt}\nFirst comment queued with 60-second delay.`,
                parse_mode: 'HTML',
              });
              return { processed: true, action: 'PUBLISHED_LINKEDIN' };
            } else {
              await tgApi('sendMessage', {
                chat_id: telegramChatId.toString(),
                text: `⚠️ <b>LinkedIn Publication Notice:</b>\n${escapeHtml(liResult.error || 'Failed to dispatch to LinkedIn.')}\n\n<i>Draft saved in your dashboard queue.</i>`,
                parse_mode: 'HTML',
              });
              return { processed: false, action: 'LINKEDIN_PUBLISH_FAILED' };
            }
          } catch (pubErr: any) {
            console.warn('[Telegram Router] Immediate LinkedIn publish failed:', pubErr);
            await tgApi('sendMessage', {
              chat_id: telegramChatId.toString(),
              text: `⚠️ <b>LinkedIn Publication Error:</b>\n${escapeHtml(pubErr.message || String(pubErr))}`,
              parse_mode: 'HTML',
            });
            return { processed: false, action: 'LINKEDIN_PUBLISH_ERROR' };
          }
        }

        await tgApi('sendMessage', {
          chat_id: telegramChatId.toString(),
          text: '✅ <b>Post Approved!</b> Queued for immediate LinkedIn publication with 60-second delayed First Comment.',
          parse_mode: 'HTML',
        });
        return { processed: true, action: 'APPROVED_POST' };
      }

      return { processed: false, action: 'ALREADY_APPROVED_OR_CONFLICT' };
    }

    // B2. Approve & Publish to X (Twitter): ax:<postId>
    if (data.startsWith('ax:')) {
      const postId = data.split(':')[1];

      if (update.callback_query?.id) {
        await tgApi('answerCallbackQuery', {
          callback_query_id: update.callback_query.id,
          text: '🐦 Publishing to X (Twitter)...',
          show_alert: false,
        }).catch(() => { });
      }

      if (!user.xConnected || !user.xAccessToken) {
        await tgApi('sendMessage', {
          chat_id: telegramChatId.toString(),
          text: '⚠️ <b>X (Twitter) Not Connected</b>\n\nPlease connect your X account from your VoiceSpread dashboard before publishing to X.',
          parse_mode: 'HTML',
        });
        return { processed: false, action: 'X_NOT_CONNECTED' };
      }

      try {
        const xResult = await publishXPostOrThread(postId);
        if (xResult.success) {
          await tgApi('sendMessage', {
            chat_id: telegramChatId.toString(),
            text: `🚀 <b>Published to X (Twitter)!</b>\n\n🔗 <a href="${xResult.publishedUrl}">View on X: ${xResult.publishedUrl}</a>`,
            parse_mode: 'HTML',
          });
          return { processed: true, action: 'PUBLISHED_X' };
        } else if (xResult.error === 'X_RATE_LIMIT_EXCEEDED') {
          await tgApi('sendMessage', {
            chat_id: telegramChatId.toString(),
            text: `⏳ <b>X Rate Limit Hit:</b> Rate limit reset in ${xResult.rateLimitResetSeconds || 60}s. Your post is saved and ready in your queue.`,
            parse_mode: 'HTML',
          });
          return { processed: false, action: 'X_RATE_LIMITED' };
        } else {
          await tgApi('sendMessage', {
            chat_id: telegramChatId.toString(),
            text: `❌ <b>X Publication Error:</b> ${escapeHtml(xResult.error || 'Failed to dispatch to X.')}`,
            parse_mode: 'HTML',
          });
          return { processed: false, action: 'X_PUBLISH_FAILED' };
        }
      } catch (xErr: any) {
        await tgApi('sendMessage', {
          chat_id: telegramChatId.toString(),
          text: `❌ <b>X Publication Failed:</b> ${escapeHtml(xErr.message || String(xErr))}`,
          parse_mode: 'HTML',
        });
        return { processed: false, action: 'X_PUBLISH_ERROR' };
      }
    }

    // B3. Omnichannel 1-Tap Publish Both: ab:<postId>
    if (data.startsWith('ab:')) {
      const postId = data.split(':')[1];

      if (update.callback_query?.id) {
        await tgApi('answerCallbackQuery', {
          callback_query_id: update.callback_query.id,
          text: '⚡ Publishing to both LinkedIn and X...',
          show_alert: false,
        }).catch(() => { });
      }

      // 1. Mark as APPROVED for LinkedIn
      await prisma.post.updateMany({
        where: {
          id: postId,
          userId: user.id,
          status: 'PENDING_APPROVAL',
        },
        data: {
          status: 'APPROVED',
          scheduledAt: new Date(),
        },
      });

      // 2. Dispatch LinkedIn publication
      let linkedInStatusText = 'Queued for immediate publication';
      try {
        if (user.linkedinMemberId && user.linkedinAccessToken) {
          const liResult = await publishApprovedPostToLinkedIn(postId);
          if (liResult.success) {
            const urnInfo = liResult.orgPostUrn && liResult.postUrn
              ? `Personal: ${liResult.postUrn} | Company: ${liResult.orgPostUrn}`
              : (liResult.orgPostUrn || liResult.postUrn);
            const companyRepost = liResult.postUrn
              ? ` | <a href="https://www.linkedin.com/feed/update/${liResult.postUrn}/">Repost on Company Page</a>`
              : '';
            linkedInStatusText = `Live (URN: <code>${urnInfo}</code>)${companyRepost}`;
          } else {
            linkedInStatusText = `⚠️ ${liResult.error || 'Publication delayed'}`;
          }
        } else {
          linkedInStatusText = '⚠️ LinkedIn not connected';
        }
      } catch (liErr: any) {
        linkedInStatusText = `⚠️ ${liErr.message || 'Queued'}`;
      }

      // 3. Dispatch X publication
      let xStatusText = '';
      if (user.xConnected && user.xAccessToken) {
        try {
          const xResult = await publishXPostOrThread(postId);
          if (xResult.success) {
            xStatusText = `Live: <a href="${xResult.publishedUrl}">${xResult.publishedUrl}</a>`;
          } else {
            xStatusText = `⚠️ ${xResult.error || 'Failed'}`;
          }
        } catch (xErr: any) {
          xStatusText = `⚠️ ${xErr.message || 'Failed'}`;
        }
      } else {
        xStatusText = '⚠️ X (Twitter) not connected (link in dashboard)';
      }

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: `🚀 <b>Omnichannel Dispatch Result</b>\n\n💼 <b>LinkedIn:</b> ${linkedInStatusText}\n\n🐦 <b>X (Twitter):</b> ${xStatusText}`,
        parse_mode: 'HTML',
      });

      return { processed: true, action: 'PUBLISHED_BOTH' };
    }

    // B3. Schedule Organically with Anti-Bot Jitter: sch_org:<postId>
    if (data.startsWith('sch_org:')) {
      const postId = data.split(':')[1];
      const { calculateScheduledTimestamp } = await import('@/lib/scheduler');
      const scheduledTimestamp = calculateScheduledTimestamp({
        mode: 'ORGANIC_WINDOW',
        hourStart: 9,
        hourEnd: 11,
      });

      await prisma.post.updateMany({
        where: { id: postId, userId: user.id },
        data: {
          status: 'APPROVED',
          scheduledAt: scheduledTimestamp,
          targetPlatform: 'BOTH',
        },
      });

      const delaySeconds = Math.max(0, Math.floor((scheduledTimestamp.getTime() - Date.now()) / 1000));
      await enqueueJob(
        'publish-scheduled-post',
        { postId, targetPlatform: 'BOTH' },
        { startAfter: delaySeconds, singletonKey: `publish-${postId}` }
      );

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: `🎲 <b>Post Scheduled Organically!</b>\n\n• <b>Target Time:</b> <code>${scheduledTimestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</code>\n• <b>Channels:</b> LinkedIn & 𝕏\n• <b>Strategy:</b> Anti-bot human jitter applied so social algorithms perceive natural human activity.`,
        parse_mode: 'HTML',
      });

      return { processed: true, action: 'SCHEDULED_ORGANIC_POST' };
    }

    // C. Remove Media: del_img:<postId>
    if (data.startsWith('del_img:')) {
      const postId = data.split(':')[1];
      await prisma.post.updateMany({
        where: { id: postId, userId: user.id },
        data: {
          mediaType: 'NONE',
          publishMediaUrl: null,
          previewImageUrl: null,
        },
      });

      if (message?.message_id) {
        const updatedKeyboard = buildApprovalKeyboard(postId, 'A', 'NONE');
        await tgApi('editMessageReplyMarkup', {
          chat_id: telegramChatId.toString(),
          message_id: message.message_id,
          reply_markup: {
            inline_keyboard: updatedKeyboard,
          },
        }).catch(() => { });
      }

      return { processed: true, action: 'MEDIA_REMOVED' };
    }

    // D1. Generate Custom AI Artwork: ai_img:<postId>
    if (data.startsWith('ai_img:')) {
      const postId = data.split(':')[1];

      // 1. Answer callback query immediately for fast founder feedback
      if (update.callback_query.id) {
        await tgApi('answerCallbackQuery', {
          callback_query_id: update.callback_query.id,
          text: '🎨 Generating custom AI artwork (takes ~5s)...',
          show_alert: false,
        }).catch(() => { });
      }

      const post = await prisma.post.findFirst({
        where: { id: postId, userId: user.id },
      });

      if (!post) return { processed: false, action: 'POST_NOT_FOUND' };

      // 2. Generate AI Artwork via Dual-Provider (Pollinations / Cloudflare)
      const aiImageUrl = await generateCustomAiImage(post.finalText || post.versionA, post.id);

      // 3. Update database record
      await prisma.post.update({
        where: { id: postId },
        data: {
          mediaType: 'IMAGE_PNG',
          previewImageUrl: aiImageUrl,
          publishMediaUrl: aiImageUrl,
        },
      });

      // 4. In-place Telegram update
      const activeKey = post.selectedArchetype === 'CONTRARIAN' ? 'A' : post.selectedArchetype === 'STORY' ? 'B' : 'C';
      const updatedKeyboard = buildApprovalKeyboard(post.id, activeKey, 'IMAGE_PNG');
      const badgeMap = {
        A: '[📢 TOF: Contrarian Reach]',
        B: '[🔥 TOF/BOF: Founder Story]',
        C: '[🧠 MOF: High-Save Playbook]',
      };
      const activeBadge = badgeMap[activeKey] || '[POST]';
      const captionText = `<b>🚀 LinkedIn Post Ready [🎨 AI Artwork]</b> <code>${activeBadge}</code>\n\n${escapeHtml(post.finalText)}\n\n<i>💡 AI Editorial Artwork generated! Tap 🎴 to restore Satori card or 🚀 to publish.</i>`;

      if (message?.message_id) {
        try {
          await tgApi('editMessageMedia', {
            chat_id: telegramChatId.toString(),
            message_id: message.message_id,
            media: {
              type: 'photo',
              media: aiImageUrl,
              caption: captionText,
              parse_mode: 'HTML',
            },
            reply_markup: {
              inline_keyboard: updatedKeyboard,
            },
          });
        } catch {
          await tgApi('editMessageText', {
            chat_id: telegramChatId.toString(),
            message_id: message.message_id,
            text: captionText,
            parse_mode: 'HTML',
            reply_markup: {
              inline_keyboard: updatedKeyboard,
            },
            link_preview_options: {
              url: aiImageUrl,
              prefer_large_media: true,
              show_above_text: true,
            },
          }).catch(() => { });
        }
      }

      return { processed: true, action: `GENERATED_AI_IMAGE_${postId}` };
    }

    // D2. Switch Back to Satori Vector Card: satori_img:<postId>
    if (data.startsWith('satori_img:')) {
      const postId = data.split(':')[1];

      if (update.callback_query.id) {
        await tgApi('answerCallbackQuery', {
          callback_query_id: update.callback_query.id,
          text: '🎴 Switching back to Satori vector card...',
          show_alert: false,
        }).catch(() => { });
      }

      const post = await prisma.post.findFirst({
        where: { id: postId, userId: user.id },
      });

      if (!post) return { processed: false, action: 'POST_NOT_FOUND' };

      let coverUrl = post.previewImageUrl;
      let pdfUrl = post.publishMediaUrl;

      // Re-render Satori if carousel slides are saved in post
      if (post.carouselSlides) {
        const { coverPng, carouselPdf } = await buildSaveMagnetCarousel(post.carouselSlides as any);
        const timestamp = Date.now();
        coverUrl = await uploadToR2(`posts/${user.id}/${timestamp}_cover.png`, coverPng, 'image/png');
        pdfUrl = await uploadToR2(`posts/${user.id}/${timestamp}_carousel.pdf`, carouselPdf, 'application/pdf');
      }

      await prisma.post.update({
        where: { id: postId },
        data: {
          mediaType: 'CAROUSEL_PDF',
          previewImageUrl: coverUrl,
          publishMediaUrl: pdfUrl,
        },
      });

      const activeKey = post.selectedArchetype === 'CONTRARIAN' ? 'A' : post.selectedArchetype === 'STORY' ? 'B' : 'C';
      const updatedKeyboard = buildApprovalKeyboard(post.id, activeKey, 'CAROUSEL_PDF');
      const badgeMap = {
        A: '[📢 TOF: Contrarian Reach]',
        B: '[🔥 TOF/BOF: Founder Story]',
        C: '[🧠 MOF: High-Save Playbook]',
      };
      const activeBadge = badgeMap[activeKey] || '[POST]';
      const captionText = `<b>🚀 LinkedIn Post Ready [🎴 Satori Card]</b> <code>${activeBadge}</code>\n\n${escapeHtml(post.finalText)}\n\n<i>💡 Satori Vector 5-Slide PDF card active! Tap 🎨 for AI Artwork or 🚀 to publish.</i>`;

      if (message?.message_id) {
        try {
          await tgApi('editMessageMedia', {
            chat_id: telegramChatId.toString(),
            message_id: message.message_id,
            media: {
              type: 'photo',
              media: coverUrl || '',
              caption: captionText,
              parse_mode: 'HTML',
            },
            reply_markup: {
              inline_keyboard: updatedKeyboard,
            },
          });
        } catch {
          await tgApi('editMessageText', {
            chat_id: telegramChatId.toString(),
            message_id: message.message_id,
            text: captionText,
            parse_mode: 'HTML',
            reply_markup: {
              inline_keyboard: updatedKeyboard,
            },
            link_preview_options: {
              url: coverUrl || '',
              prefer_large_media: true,
              show_above_text: true,
            },
          }).catch(() => { });
        }
      }

      return { processed: true, action: `SWITCHED_TO_SATORI_${postId}` };
    }

    // D3. Re-roll Visual Template Theme: re_img:<postId>
    if (data.startsWith('re_img:')) {
      const postId = data.split(':')[1];

      if (update.callback_query.id) {
        await tgApi('answerCallbackQuery', {
          callback_query_id: update.callback_query.id,
          text: '🔄 Re-rolling visual template theme...',
          show_alert: false,
        }).catch(() => { });
      }

      const post = await prisma.post.findFirst({
        where: { id: postId, userId: user.id },
      });

      if (!post || !post.carouselSlides) return { processed: false, action: 'POST_NOT_FOUND' };

      const themeCatalog = [
        'THEME_SLATE_DEFAULT',
        'THEME_EDITORIAL_PAPER_01',
        'THEME_TERMINAL_MATRIX_01',
        'THEME_GLASS_VIOLET_01',
        'THEME_CLEAN_SAAS_01',
        'THEME_GLASS_CYBERSLATE_08',
        'THEME_EDITORIAL_MOLESKINE_03',
        'THEME_TERMINAL_CYBERPUNK_02',
      ];
      const currentSlides = post.carouselSlides as any;
      const currentThemeId = currentSlides.themeId || 'THEME_SLATE_DEFAULT';
      const nextThemeId = themeCatalog[(themeCatalog.indexOf(currentThemeId) + 1) % themeCatalog.length] || 'THEME_SLATE_DEFAULT';
      const resolved = getSatoriTheme(nextThemeId);
      currentSlides.themeId = nextThemeId;
      currentSlides.themeColor = resolved.accentColor;

      const { coverPng, carouselPdf } = await buildSaveMagnetCarousel(currentSlides);
      const timestamp = Date.now();
      const coverUrl = await uploadToR2(`posts/${user.id}/${timestamp}_reroll_cover.png`, coverPng, 'image/png');
      const pdfUrl = await uploadToR2(`posts/${user.id}/${timestamp}_reroll_carousel.pdf`, carouselPdf, 'application/pdf');

      await prisma.post.update({
        where: { id: postId },
        data: {
          mediaType: 'CAROUSEL_PDF',
          previewImageUrl: coverUrl,
          publishMediaUrl: pdfUrl,
          carouselSlides: currentSlides,
        },
      });

      const activeKey = post.selectedArchetype === 'CONTRARIAN' ? 'A' : post.selectedArchetype === 'STORY' ? 'B' : 'C';
      const updatedKeyboard = buildApprovalKeyboard(post.id, activeKey, 'CAROUSEL_PDF');
      const captionText = `<b>🚀 LinkedIn Post Ready [🔄 Theme: ${resolved.name}]</b>\n\n${escapeHtml(post.finalText)}\n\n<i>💡 Visual style updated to ${resolved.name} (${resolved.category})! Tap 🚀 to publish.</i>`;

      if (message?.message_id) {
        try {
          await tgApi('editMessageMedia', {
            chat_id: telegramChatId.toString(),
            message_id: message.message_id,
            media: {
              type: 'photo',
              media: coverUrl,
              caption: captionText,
              parse_mode: 'HTML',
            },
            reply_markup: {
              inline_keyboard: updatedKeyboard,
            },
          });
        } catch {
          await tgApi('editMessageText', {
            chat_id: telegramChatId.toString(),
            message_id: message.message_id,
            text: captionText,
            parse_mode: 'HTML',
            reply_markup: {
              inline_keyboard: updatedKeyboard,
            },
            link_preview_options: {
              url: coverUrl,
              prefer_large_media: true,
              show_above_text: true,
            },
          }).catch(() => { });
        }
      }

      return { processed: true, action: `REROLLED_TEMPLATE_${postId}` };
    }

    // D. Logo Placement: set_logo_pos:TOP_LEFT | TOP_RIGHT | BOTTOM_RIGHT | NONE
    if (data.startsWith('set_logo_pos:')) {
      const pos = data.split(':')[1] as 'TOP_LEFT' | 'TOP_RIGHT' | 'BOTTOM_RIGHT' | 'NONE';
      if (['TOP_LEFT', 'TOP_RIGHT', 'BOTTOM_RIGHT', 'NONE'].includes(pos)) {
        await prisma.brandBrain.updateMany({
          where: { userId: user.id },
          data: { logoPlacement: pos } as any,
        });
        await prisma.user.update({
          where: { id: user.id },
          data: { logoPlacement: pos } as any,
        });

        const posLabels: Record<string, string> = {
          TOP_LEFT: 'Top Left (Agency Standard ↖️)',
          TOP_RIGHT: 'Top Right ↗️',
          BOTTOM_RIGHT: 'Bottom Right (Footer ↘️)',
          NONE: 'No Logo (Clean / Minimal 🚫)',
        };

        const confirmMsg = pos === 'NONE'
          ? `✅ <b>Logo Setting Updated!</b>\n\n<b>No logo</b> will be displayed on any future carousels, slides, or images.`
          : `✅ <b>Logo Placement Updated!</b>\n\nYour 1:1 company logo is now positioned at: <b>${posLabels[pos]}</b> on all future carousels, slides, and images.`;

        await tgApi('sendMessage', {
          chat_id: telegramChatId.toString(),
          text: confirmMsg,
          parse_mode: 'HTML',
        });
        return { processed: true, action: `UPDATED_LOGO_PLACEMENT_${pos}` };
      }
    }

    // E. Region Selection: set_region:INDIA | USA | CANADA | UK | GLOBAL
    if (data.startsWith('set_region:')) {
      const region = data.split(':')[1].toUpperCase();
      const holidays = getHolidaysForRegion(region);

      await prisma.brandBrain.updateMany({
        where: { userId: user.id },
        data: { targetCountry: region, festiveHolidays: holidays as any } as any,
      });
      await prisma.user.update({
        where: { id: user.id },
        data: { targetCountry: region, festiveHolidays: holidays as any } as any,
      });

      // Synchronize into BrandMilestones
      for (const h of holidays) {
        const parsedDate = new Date(h.date);
        if (!isNaN(parsedDate.getTime())) {
          const existing = await prisma.brandMilestone.findFirst({
            where: { userId: user.id, title: h.name, eventType: 'FESTIVE' },
          });
          if (existing) {
            await prisma.brandMilestone.update({
              where: { id: existing.id },
              data: { date: parsedDate, postPrompt: h.promptHint, isActive: true },
            });
          } else {
            await prisma.brandMilestone.create({
              data: {
                userId: user.id,
                title: h.name,
                eventType: 'FESTIVE',
                date: parsedDate,
                postPrompt: h.promptHint,
                description: `Observed celebration for ${region}`,
                isActive: true,
              },
            });
          }
        }
      }

      const flagMap: Record<string, string> = {
        INDIA: 'India 🇮🇳 (Happy Diwali, Happy Holi, Independence Day, Republic Day, New Year)',
        USA: 'USA 🇺🇸 (Merry Christmas, Happy Thanksgiving, 4th of July, Labor Day, New Year)',
        CANADA: 'Canada 🇨🇦 (Merry Christmas, Thanksgiving, Canada Day, New Year)',
        UK: 'United Kingdom 🇬🇧 (Merry Christmas, Boxing Day, New Year)',
        GLOBAL: 'Global 🌐 (New Year, Global Celebrations)',
      };

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: `✅ <b>Target Region & Festive Calendar Configured!</b>\n\n` +
          `Your active region is now set to <b>${flagMap[region] || region}</b>.\n\n` +
          `Regional holidays are saved in your PostgreSQL database and will prompt automated celebration drafts.\n\n` +
          `Tap below to view all scheduled holidays or draft an instant festive post:`,
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [
              { text: '📅 View Active Holidays', callback_data: 'view_holidays' },
              { text: '✨ Draft Festive Post', callback_data: 'draft_festive' },
            ],
          ],
        },
      });

      return { processed: true, action: `SET_REGION_${region}` };
    }

    // F. View Holidays List: view_holidays
    if (data === 'view_holidays') {
      const brain = await prisma.brandBrain.findUnique({ where: { userId: user.id } });
      const targetCountry = (brain as any)?.targetCountry || (user as any)?.targetCountry || 'INDIA';
      const holidays: FestiveHoliday[] =
        (brain as any)?.festiveHolidays || (user as any)?.festiveHolidays || getHolidaysForRegion(targetCountry);

      const holidayLines = holidays
        .map((h, i) => `${h.enabled ? '✅' : '⚪'} <b>${escapeHtml(h.name)}</b> — <code>${h.date}</code>${h.region === 'CUSTOM' ? ' <i>(Custom)</i>' : ''}`)
        .join('\n');

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: `🎉 <b>Your Confirmed Festive Calendar (${targetCountry})</b>\n\n` +
          `${holidayLines || 'No holidays registered yet.'}\n\n` +
          `📝 <b>To add any custom holiday:</b>\n` +
          `<code>/holiday &lt;Name&gt; | &lt;YYYY-MM-DD&gt; [| &lt;Prompt Hint&gt;]</code>\n\n` +
          `<i>Example:</i> <code>/holiday Happy Diwali | 2026-11-08 | Eliminating tech debt</code>`,
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [{ text: '✨ Draft Festive Post Now', callback_data: 'draft_festive' }],
          ],
        },
      });

      return { processed: true, action: 'VIEWED_HOLIDAYS' };
    }

    // G. Draft Festive Post: draft_festive
    if (data === 'draft_festive' || data.startsWith('draft_festive:')) {
      const brain = await prisma.brandBrain.findUnique({ where: { userId: user.id } });
      const targetCountry = (brain as any)?.targetCountry || (user as any)?.targetCountry || 'INDIA';
      const holidays: FestiveHoliday[] =
        (brain as any)?.festiveHolidays || (user as any)?.festiveHolidays || getHolidaysForRegion(targetCountry);

      const activeHolidays = holidays.filter((h) => h.enabled);
      const chosenHoliday = activeHolidays[0] || {
        id: 'festive_default',
        name: targetCountry === 'INDIA' ? 'Happy Diwali' : 'Merry Christmas',
        date: '2026-11-08',
        region: targetCountry as any,
        enabled: true,
        promptHint: 'A heartfelt reflection on founder craftsmanship and customer appreciation.',
      };

      // Enforce Subscription Tier Limit
      const limitCheck = await checkUserGenerationLimit(user.id, user.tier || 'TRIAL');
      if (!limitCheck.allowed) {
        await tgApi('sendMessage', {
          chat_id: telegramChatId.toString(),
          text: `⚠️ <b>Daily Post Creation Limit Reached (${limitCheck.todayCount}/${limitCheck.dailyLimit})</b>\n\n` +
            `You have generated all ${limitCheck.dailyLimit} posts available today for your <b>${escapeHtml(limitCheck.tierName)}</b> plan.\n\n` +
            `👉 Upgrade your plan in your <a href="https://voicespread-app.vercel.app/dashboard">VoiceSpread Dashboard</a> for higher daily capacity, or come back tomorrow (00:00 UTC).`,
          parse_mode: 'HTML',
        });
        return { processed: false, action: 'DAILY_POST_LIMIT_REACHED' };
      }

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: `🎆 <b>Generating Festive Post for "${escapeHtml(chosenHoliday.name)}"...</b>\n\nSynthesizing 3 founder archetypes (Contrarian, Story, Playbook) and building 5-slide carousel with your 1:1 logo badge.`,
        parse_mode: 'HTML',
      });

      const prompt = buildFestivePrompt(chosenHoliday.name, chosenHoliday.promptHint);

      const postId = await runFullDraftAndApprovalPipeline({
        userId: user.id,
        transcription: prompt,
        trendHeadline: `Festive Celebration: ${chosenHoliday.name}`,
      });

      return { processed: true, action: `DRAFTED_FESTIVE_${postId}` };
    }


    // H. Autopilot Mode Selection: autopilot_mode:HIL | AUTONOMOUS
    if (data.startsWith('autopilot_mode:')) {
      const mode = data.split(':')[1] as 'HIL' | 'AUTONOMOUS';
      const userRecord = await prisma.user.findUnique({ where: { id: user.id } });
      const currentConfig: AutopilotConfig = (userRecord as any)?.autopilotConfig || {
        enabled: true,
        approvalMode: 'HIL',
        cadence: 'MON_TO_FRI',
        generationTime: '06:00',
        publishTime: '08:30',
        timezone: 'America/New_York',
        minQualityScore: 8.0,
      };

      currentConfig.approvalMode = mode;
      currentConfig.enabled = true;

      await prisma.user.update({
        where: { id: user.id },
        data: { autopilotConfig: currentConfig as any },
      });

      const modeDesc = mode === 'HIL'
        ? '🅰️ <b>Option A: Human-in-the-Loop</b>\n• AI automatically drafts post on schedule.\n• Critic Agent grades quality (Quality Gate &gt; 8.0/10).\n• Dispatches interactive card to this chat for your 1-click approval before publishing.'
        : '🅱️ <b>Option B: 100% Autonomous Autopilot</b>\n• AI autonomously mines non-controversial industry topics based on company context and past 15 posts.\n• Critic Agent must score &gt;= 8.0/10 with zero safety flags.\n• Automatically publishes to LinkedIn at scheduled time without requiring manual review.';

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: '⚙️ <b>Execution Mode Updated!</b>\n\n' + modeDesc + '\n\n━━━━━━━━━━━━━━━━━━━\n<b>Question 1: Which posting schedule do you want?</b>\n\nChoose your preferred posting cadence:',
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [{ text: '📅 A. Monday to Friday (5 posts/wk)', callback_data: 'autopilot_cadence:MON_TO_FRI' }],
            [{ text: '📅 B. Mon, Wed, Fri (3 posts/wk)', callback_data: 'autopilot_cadence:MON_WED_FRI' }],
            [{ text: '📅 C. Once a week (1 post/wk)', callback_data: 'autopilot_cadence:ONCE_A_WEEK' }],
            [{ text: '📅 D. Custom Days (Select Days)', callback_data: 'autopilot_cadence:CUSTOM' }],
          ],
        },
      });

      return { processed: true, action: 'SET_AUTOPILOT_MODE_' + mode };
    }

    // I. Autopilot Cadence Selection (Question 1)
    if (data.startsWith('autopilot_cadence:')) {
      const cadence = data.split(':')[1] as AutopilotConfig['cadence'];
      const userRecord = await prisma.user.findUnique({ where: { id: user.id } });
      const currentConfig: AutopilotConfig = (userRecord as any)?.autopilotConfig || {
        enabled: true,
        approvalMode: 'HIL',
        cadence: 'MON_TO_FRI',
        generationTime: '06:00',
        publishTime: '08:30',
        timezone: 'America/New_York',
        minQualityScore: 8.0,
      };

      currentConfig.cadence = cadence;

      await prisma.user.update({
        where: { id: user.id },
        data: { autopilotConfig: currentConfig as any },
      });

      const cadenceLabels: Record<string, string> = {
        MON_TO_FRI: 'Monday to Friday (Mon, Tue, Wed, Thu, Fri)',
        MON_WED_FRI: 'Monday, Wednesday, Friday',
        ONCE_A_WEEK: 'Once a week (Wednesday morning)',
        CUSTOM: 'Custom (Tuesdays & Thursdays)',
      };

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: '✅ <b>Cadence Saved:</b> ' + (cadenceLabels[cadence] || cadence) + '\n\n━━━━━━━━━━━━━━━━━━━\n<b>Question 2: Select Post Generation & Upload Timing</b>\n\n• <b>Post Generation Time:</b> When AI mines signals and drafts the post.\n• <b>LinkedIn Upload Time:</b> When the post is scheduled/published on LinkedIn.\n• <b>Active Timezone:</b> <code>' + currentConfig.timezone + '</code>\n\nSelect a standard schedule or customize:',
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [{ text: '🌅 Gen 06:00 AM ➔ Upload 08:30 AM (Peak Morning)', callback_data: 'autopilot_timing:06:00_08:30' }],
            [{ text: '☕ Gen 07:30 AM ➔ Upload 09:15 AM (US/EU Commute)', callback_data: 'autopilot_timing:07:30_09:15' }],
            [{ text: '🥗 Gen 11:30 AM ➔ Upload 13:00 PM (Lunch Break)', callback_data: 'autopilot_timing:11:30_13:00' }],
            [{ text: '🌆 Gen 16:30 PM ➔ Upload 18:00 PM (Evening Catchup)', callback_data: 'autopilot_timing:16:30_18:00' }],
            [{ text: '🌐 Change Timezone', callback_data: 'autopilot_tz_menu' }],
          ],
        },
      });

      return { processed: true, action: 'SET_AUTOPILOT_CADENCE_' + cadence };
    }

    // J. Autopilot Timing Selection (Question 2)
    if (data.startsWith('autopilot_timing:')) {
      const times = data.split(':')[1].split('_');
      const genTime = times[0] || '06:00';
      const pubTime = times[1] || '08:30';

      const userRecord = await prisma.user.findUnique({ where: { id: user.id } });
      const currentConfig: AutopilotConfig = (userRecord as any)?.autopilotConfig || {
        enabled: true,
        approvalMode: 'HIL',
        cadence: 'MON_TO_FRI',
        generationTime: '06:00',
        publishTime: '08:30',
        timezone: 'America/New_York',
        minQualityScore: 8.0,
      };

      currentConfig.generationTime = genTime;
      currentConfig.publishTime = pubTime;
      currentConfig.enabled = true;

      await prisma.user.update({
        where: { id: user.id },
        data: { autopilotConfig: currentConfig as any },
      });

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: '🎉 <b>Autopilot Setup Complete & Active!</b>\n\n' +
          '• <b>Mode:</b> ' + (currentConfig.approvalMode === 'HIL' ? '🅰️ Option A (Human Approval Required)' : '🅱️ Option B (Autonomous Auto-Publish)') + '\n' +
          '• <b>Cadence:</b> ' + currentConfig.cadence + '\n' +
          '• <b>Draft Generation:</b> ' + genTime + ' (' + currentConfig.timezone + ')\n' +
          '• <b>LinkedIn Publish:</b> ' + pubTime + ' (' + currentConfig.timezone + ')\n' +
          '• <b>Critic Quality Gate:</b> Score &gt;= 8.0/10\n' +
          '• <b>Safety Guardrails:</b> Strict non-controversial filter (No politics/scandals)\n\n' +
          'Tap below to run an instant test draft or view configuration:',
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [{ text: '⚡ Run Test Autopilot Draft Now', callback_data: 'autopilot_test_now' }],
            [{ text: '⚙️ View / Modify Settings', callback_data: 'autopilot_menu' }],
          ],
        },
      });

      return { processed: true, action: 'SET_AUTOPILOT_TIMING_' + genTime + '_' + pubTime };
    }

    // K. Autopilot Timezone Menu & Selection
    if (data === 'autopilot_tz_menu') {
      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: '🌐 <b>Select Your Preferred Timezone:</b>',
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [
              { text: '🇺🇸 US East (New York - EST)', callback_data: 'autopilot_tz:America/New_York' },
              { text: '🇺🇸 US West (LA - PST)', callback_data: 'autopilot_tz:America/Los_Angeles' },
            ],
            [
              { text: '🇮🇳 India (IST)', callback_data: 'autopilot_tz:Asia/Kolkata' },
              { text: '🇬🇧 London (GMT/BST)', callback_data: 'autopilot_tz:Europe/London' },
            ],
            [
              { text: '🇪🇺 Europe (Berlin - CET)', callback_data: 'autopilot_tz:Europe/Berlin' },
              { text: '🇸🇬 Singapore (SGT)', callback_data: 'autopilot_tz:Asia/Singapore' },
            ],
          ],
        },
      });
      return { processed: true, action: 'SENT_TZ_MENU' };
    }

    if (data.startsWith('autopilot_tz:')) {
      const tz = data.split(':')[1];
      const userRecord = await prisma.user.findUnique({ where: { id: user.id } });
      const currentConfig: AutopilotConfig = (userRecord as any)?.autopilotConfig || {
        enabled: true,
        approvalMode: 'HIL',
        cadence: 'MON_TO_FRI',
        generationTime: '06:00',
        publishTime: '08:30',
        timezone: 'America/New_York',
        minQualityScore: 8.0,
      };

      currentConfig.timezone = tz;
      await prisma.user.update({
        where: { id: user.id },
        data: { autopilotConfig: currentConfig as any },
      });

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: '✅ <b>Timezone Updated to:</b> <code>' + tz + '</code>\n\nNow select your daily generation and publish timing:',
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [{ text: '🌅 Gen 06:00 AM ➔ Upload 08:30 AM', callback_data: 'autopilot_timing:06:00_08:30' }],
            [{ text: '☕ Gen 07:30 AM ➔ Upload 09:15 AM', callback_data: 'autopilot_timing:07:30_09:15' }],
            [{ text: '🥗 Gen 11:30 AM ➔ Upload 13:00 PM', callback_data: 'autopilot_timing:11:30_13:00' }],
          ],
        },
      });
      return { processed: true, action: 'SET_TZ_' + tz };
    }

    // L. Test Autopilot Draft Instantly
    if (data === 'autopilot_test_now') {
      const userRecord = await prisma.user.findUnique({ where: { id: user.id } });
      const currentConfig: AutopilotConfig = (userRecord as any)?.autopilotConfig || {
        enabled: true,
        approvalMode: 'HIL',
        cadence: 'MON_TO_FRI',
        generationTime: '06:00',
        publishTime: '08:30',
        timezone: 'America/New_York',
        minQualityScore: 8.0,
      };

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: '⚡ <b>Running Zero-Input Autopilot Pipeline...</b>\n\n1. Mining fresh non-controversial industry topic based on BrandBrain & past 15 posts.\n2. Synthesizing 3 executive post archetypes + Save-Magnet carousel.\n3. Evaluating through Critic & Safety Agent (&gt; 8.0 threshold).',
        parse_mode: 'HTML',
      });

      try {
        const result = await executeAutopilotDraftPipeline({
          userId: user.id,
          config: currentConfig,
        });

        return { processed: true, action: 'EXECUTED_TEST_AUTOPILOT_' + (result.postId || 'FAIL') };
      } catch (err: any) {
        await tgApi('sendMessage', {
          chat_id: telegramChatId.toString(),
          text: '⚠️ <b>Autopilot Test Notice:</b> ' + escapeHtml(err?.message || 'Error executing pipeline'),
          parse_mode: 'HTML',
        });
        return { processed: false, action: 'AUTOPILOT_TEST_ERROR' };
      }
    }

    // M. Autopilot Menu
    if (data === 'autopilot_menu') {
      const userRecord = await prisma.user.findUnique({ where: { id: user.id } });
      const cfg: AutopilotConfig = (userRecord as any)?.autopilotConfig || {
        enabled: false,
        approvalMode: 'HIL',
        cadence: 'MON_TO_FRI',
        generationTime: '06:00',
        publishTime: '08:30',
        timezone: 'America/New_York',
        minQualityScore: 8.0,
      };

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: '🤖 <b>Zero-Input Autopilot Ghostwriter Control Panel</b>\n\n' +
          '• <b>Status:</b> ' + (cfg.enabled ? '🟢 Active' : '⚪ Paused') + '\n' +
          '• <b>Mode:</b> ' + (cfg.approvalMode === 'HIL' ? '🅰️ Option A (Human-in-the-Loop Approval)' : '🅱️ Option B (Autonomous Auto-Publish)') + '\n' +
          '• <b>Cadence:</b> ' + cfg.cadence + '\n' +
          '• <b>Generation Time:</b> ' + cfg.generationTime + ' (' + cfg.timezone + ')\n' +
          '• <b>Upload Time:</b> ' + cfg.publishTime + ' (' + cfg.timezone + ')\n' +
          '• <b>Critic Gate:</b> Score &gt;= 8.0/10\n' +
          '• <b>Policy:</b> 100% Safe (No politics or controversy)\n\n' +
          'Select an action:',
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [
              { text: cfg.approvalMode === 'HIL' ? '✓ 🅰️ Option A (HIL)' : '🅰️ Option A (HIL)', callback_data: 'autopilot_mode:HIL' },
              { text: cfg.approvalMode === 'AUTONOMOUS' ? '✓ 🅱️ Option B (Auto)' : '🅱️ Option B (Auto)', callback_data: 'autopilot_mode:AUTONOMOUS' },
            ],
            [
              { text: '📅 Change Cadence (Q1)', callback_data: 'autopilot_cadence:MON_TO_FRI' },
              { text: '⏰ Change Timing (Q2)', callback_data: 'autopilot_timing:06:00_08:30' },
            ],
            [
              { text: '⚡ Run Instant Test Draft', callback_data: 'autopilot_test_now' },
              { text: cfg.enabled ? '⏸ Pause Autopilot' : '▶️ Resume Autopilot', callback_data: 'autopilot_toggle' },
            ],
          ],
        },
      });

      return { processed: true, action: 'SENT_AUTOPILOT_MENU' };
    }

    if (data === 'autopilot_toggle') {
      const userRecord = await prisma.user.findUnique({ where: { id: user.id } });
      const cfg: AutopilotConfig = (userRecord as any)?.autopilotConfig || {
        enabled: false,
        approvalMode: 'HIL',
        cadence: 'MON_TO_FRI',
        generationTime: '06:00',
        publishTime: '08:30',
        timezone: 'America/New_York',
        minQualityScore: 8.0,
      };

      cfg.enabled = !cfg.enabled;
      await prisma.user.update({
        where: { id: user.id },
        data: { autopilotConfig: cfg as any },
      });

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: cfg.enabled ? '🟢 <b>Autopilot Resumed!</b> Posts will generate on schedule.' : '⏸ <b>Autopilot Paused.</b> No automatic drafts will trigger.',
        parse_mode: 'HTML',
      });
      return { processed: true, action: 'TOGGLED_AUTOPILOT_' + cfg.enabled };
    }

    // N. Stop Generating / Pause Autopilot
    if (data === 'stop_generating' || data === 'autopilot_pause') {
      const userRecord = await prisma.user.findUnique({ where: { id: user.id } });
      const currentCfg = (userRecord as any)?.autopilotConfig || {};
      const updatedCfg = {
        ...currentCfg,
        enabled: false,
        xEngine: { ...(currentCfg.xEngine || {}), enabled: false },
        personalEngine: { ...(currentCfg.personalEngine || {}), enabled: false },
        companyEngine: { ...(currentCfg.companyEngine || {}), enabled: false },
      };

      await prisma.user.update({
        where: { id: user.id },
        data: { autopilotConfig: updatedCfg as any },
      });

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: '🛑 <b>Autopilot & Post Generation Paused!</b>\n\n' +
          'All automated post drafting and scheduled background drops have been immediately halted.\n\n' +
          '• <b>𝕏 Engine:</b> ⏸ Paused\n' +
          '• <b>Personal Profile:</b> ⏸ Paused\n' +
          '• <b>Company Page:</b> ⏸ Paused\n\n' +
          '💡 <i>To resume later, tap Resume below or toggle it back on in your <a href="https://voicespread-app.vercel.app/dashboard">VoiceSpread Dashboard</a>.</i>',
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [
              { text: '▶️ Resume Autopilot', callback_data: 'autopilot_toggle' },
              { text: '⚙️ Configure in Dashboard', url: 'https://voicespread-app.vercel.app/dashboard' },
            ],
          ],
        },
      });

      return { processed: true, action: 'STOP_GENERATING_SUCCESS' };
    }

    return { processed: false, action: 'UNKNOWN_CALLBACK' };
  }

  // --------------------------------------------------------------------------
  // 2. Process Photo Message (Add or Update 1:1 Company Logo)
  // --------------------------------------------------------------------------
  if (update.message?.photo && update.message.photo.length > 0) {
    const msg = update.message;
    const photoList = update.message.photo;
    const telegramChatId = BigInt(msg.chat.id);

    const user = await prisma.user.findFirst({
      where: { telegramChatId },
    });

    if (!user) {
      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: '⚠️ You have not paired your account. Send <code>/start &lt;pairing-code&gt;</code> from your Go-Online dashboard.',
        parse_mode: 'HTML',
      });
      return { processed: false, action: 'UNPAIRED_PHOTO' };
    }

    const bestPhoto = photoList[photoList.length - 1];
    let logoUrl: string = '';

    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (token && !token.includes('dummy')) {
      try {
        const fileData = await tgApi<{ ok: boolean; result?: { file_path?: string } }>('getFile', { file_id: bestPhoto.file_id });
        if (fileData.result?.file_path) {
          const downloadUrl = `https://api.telegram.org/file/bot${token}/${fileData.result.file_path}`;
          const imageRes = await fetch(downloadUrl);
          if (imageRes.ok) {
            const buf = Buffer.from(await imageRes.arrayBuffer());
            const { uploadToR2 } = await import('@/lib/r2');
            const key = `logos/${user.id}/${Date.now()}_logo.png`;
            logoUrl = await uploadToR2(key, buf, 'image/png');
          }
        }
      } catch (err) {
        console.error('[Telegram Router] Failed downloading Telegram photo:', err);
      }
    }

    if (!logoUrl) {
      logoUrl = `https://storage.go-online.io/logos/${user.id}/logo_${bestPhoto.file_id.slice(0, 8)}.png`;
    }

    await prisma.brandBrain.updateMany({
      where: { userId: user.id },
      data: { companyLogoUrl: logoUrl } as any,
    });
    await prisma.user.update({
      where: { id: user.id },
      data: { companyLogoUrl: logoUrl } as any,
    });

    await tgApi('sendMessage', {
      chat_id: telegramChatId.toString(),
      text: `🎨 <b>1:1 Company Logo Received & Updated!</b>\n\n` +
        `Your company logo is now saved in BrandBrain and will be placed on all generated 1080x1350 carousels, slides, and images.\n\n` +
        `<b>Choose where your logo should be placed:</b>`,
      parse_mode: 'HTML',
      reply_markup: {
        inline_keyboard: [
          [
            { text: '↖️ Top Left (Agency Standard)', callback_data: 'set_logo_pos:TOP_LEFT' },
            { text: '↗️ Top Right', callback_data: 'set_logo_pos:TOP_RIGHT' },
          ],
          [
            { text: '↘️ Bottom Right (Footer)', callback_data: 'set_logo_pos:BOTTOM_RIGHT' },
          ],
        ],
      },
    });

    return { processed: true, action: 'UPDATED_LOGO_FROM_TELEGRAM_PHOTO' };
  }

  // --------------------------------------------------------------------------
  // 3. Process Voice Note / Audio Message
  // --------------------------------------------------------------------------
  if (update.message?.voice || update.message?.audio) {
    const msg = update.message;
    const telegramChatId = BigInt(msg.chat.id);

    const user = await prisma.user.findFirst({
      where: { telegramChatId },
    });

    if (!user) {
      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: '⚠️ You have not paired your account. Send <code>/start &lt;pairing-code&gt;</code> from your Go-Online dashboard.',
        parse_mode: 'HTML',
      }).catch((e) => console.warn('[Telegram Router] Unpaired notice error:', e));
      return { processed: false, action: 'UNPAIRED_VOICE' };
    }

    // Hard Limit 1: Voice Duration Cap (Max 3 Minutes / 180s) & Size Cap (Max 5MB)
    const voiceDuration = msg.voice?.duration || (msg.audio as any)?.duration || 0;
    const voiceFileSize = (msg.voice as any)?.file_size || (msg.audio as any)?.file_size || 0;

    if (voiceDuration > 180 || voiceFileSize > 5 * 1024 * 1024) {
      const mins = Math.floor(voiceDuration / 60);
      const secs = voiceDuration % 60;
      const durationLabel = voiceDuration > 0 ? `${mins}m ${secs}s` : 'Over 5MB';
      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: `⏱️ <b>Voice Note Exceeds 3-Minute Limit (${durationLabel})</b>\n\n` +
          `VoiceSpread is engineered for punchy, high-signal founder rants. Voice notes are capped at <b>3 minutes (180 seconds)</b> to protect AI token limits and maintain sharp post cadence.\n\n` +
          `💡 <i>Tip: Cut the preamble, focus on your 1 core technical contrarian take or lesson, and send again!</i>`,
        parse_mode: 'HTML',
      }).catch((err) => console.warn('[Telegram Router] sendMessage voice limit warning error:', err));
      return { processed: false, action: 'VOICE_EXCEEDED_3MIN_LIMIT' };
    }

    // Transcribe with Groq Whisper
    let audioBuffer: Buffer | null = null;
    const fileId = msg.voice?.file_id || msg.audio?.file_id;
    if (fileId) {
      const { downloadTelegramFile } = await import('@/lib/telegram');
      audioBuffer = await downloadTelegramFile(fileId);
    }
    let rawTranscription = await transcribeVoiceWithGroq(audioBuffer || Buffer.from('sample audio stream'));

    // Post-transcription Word Cap: Max 450 words (equivalent to 3 mins of natural speech)
    const voiceWords = rawTranscription.split(/\s+/).filter(Boolean);
    if (voiceWords.length > 450) {
      rawTranscription = voiceWords.slice(0, 450).join(' ') + '...';
    }

    // Security Gate: Block Prompt Injections & Strip Meta-Scaffolding from Voice
    const inspection = inspectAndSanitizeInput(rawTranscription);
    if (!inspection.isSafe) {
      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: '⚠️ <b>Prompt Injection Blocked</b>\n\nYour voice note contained system override directives or instruction hijacking patterns. VoiceSpread only processes authentic founder rants, product stories, and business insights.',
        parse_mode: 'HTML',
      });
      return { processed: false, action: 'VOICE_PROMPT_INJECTION_BLOCKED' };
    }
    const transcription = inspection.sanitizedText;

    // Check if user is replying to a TrendItem prompt
    let trendHeadline: string | undefined;
    let trendId: string | undefined;

    if (msg.reply_to_message?.text) {
      const trend = await prisma.trendItem.findFirst({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
      });
      if (trend) {
        trendHeadline = trend.headline;
        trendId = trend.id;
      }
    }

    // Enforce Subscription Tier Limits
    const { checkUserGenerationLimit } = await import('@/lib/tier-limits');
    const limitCheck = await checkUserGenerationLimit(user.id, user.tier || 'TRIAL');
    if (!limitCheck.allowed) {
      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: `⚠️ <b>Daily Post Creation Limit Reached (${limitCheck.todayCount}/${limitCheck.dailyLimit})</b>\n\n` +
          `You have generated all ${limitCheck.dailyLimit} posts available today for your <b>${escapeHtml(limitCheck.tierName)}</b> plan.\n\n` +
          `👉 Upgrade your plan in your <a href="https://voicespread-app.vercel.app/dashboard">VoiceSpread Dashboard</a> for higher daily post generation capacity, or come back tomorrow (00:00 UTC).`,
        parse_mode: 'HTML',
      });
      return { processed: false, action: 'DAILY_POST_LIMIT_REACHED' };
    }

    // Run Full Pipeline with resilient failure handling & admin alert
    try {
      const postId = await runFullDraftAndApprovalPipeline({
        userId: user.id,
        transcription,
        trendId,
        trendHeadline,
      });
      return { processed: true, action: `DRAFTED_POST_${postId}` };
    } catch (pipelineErr) {
      const { dispatchAdminOutageAlert } = await import('@/lib/alerts');
      await dispatchAdminOutageAlert({
        service: 'AI_PROVIDER',
        severity: 'CRITICAL',
        message: `Draft and Carousel pipeline failed for user ${user.id}: ${pipelineErr instanceof Error ? pipelineErr.message : String(pipelineErr)}`,
        error: pipelineErr,
        userId: user.id,
        userChatId: telegramChatId,
      });
      return { processed: false, action: 'PIPELINE_ERROR_ALERTED' };
    }
  }

  // --------------------------------------------------------------------------
  // 3. Process Commands: /start <code> Pairing
  // --------------------------------------------------------------------------
  if (update.message?.text?.startsWith('/start')) {
    const msg = update.message;
    const textContent = msg.text || '';
    const parts = textContent.trim().split(/\s+/);
    const code = parts[1];
    const telegramChatId = BigInt(msg.chat.id);
    const telegramUserId = BigInt(msg.from?.id || msg.chat.id);

    if (!code) {
      // Check if user is already actively paired
      const existingUser = await prisma.user.findFirst({
        where: { telegramChatId },
        select: { email: true, name: true },
      });

      if (existingUser) {
        await tgApi('sendMessage', {
          chat_id: telegramChatId.toString(),
          text: `👋 <b>Welcome back to VoiceSpread!</b>\n\n✅ Your Telegram is actively paired with: <b>${escapeHtml(existingUser.email)}</b>\n\n🎙️ <b>Send a 15–60s voice note</b> anytime to draft viral LinkedIn & 𝕏 posts!\n\n💡 <i>To link to a different VoiceSpread account, reply here with your other login email address.</i>`,
          parse_mode: 'HTML',
        });
        return { processed: true, action: 'START_ALREADY_PAIRED' };
      }

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: '👋 <b>Welcome to VoiceSpread!</b>\n\nTo link your Telegram account with your dashboard:\n\n1️⃣ Open your <a href="https://voicespread-app.vercel.app/dashboard">VoiceSpread Dashboard</a>\n2️⃣ Click <b>📲 Pair Telegram Bot</b>\n3️⃣ Tap <b>✈️ Open in Telegram App (1-Tap)</b>, or send:\n<code>/start &lt;code&gt;</code>\n\n💡 <i>Or simply reply to this bot with your VoiceSpread login email to pair instantly!</i>',
        parse_mode: 'HTML',
      });
      return { processed: true, action: 'START_WITHOUT_CODE' };
    }

    // Pair user account
    let user = await prisma.user.findFirst({
      where: {
        telegramPairCode: code,
        telegramPairExpiry: { gte: new Date() },
      },
    });

    if (!user) {
      // Fallback: check case-insensitive or any-expiry match
      user = await prisma.user.findFirst({
        where: {
          telegramPairCode: { equals: code, mode: 'insensitive' },
        },
      });
    }

    if (!user) {
      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: '❌ <b>Invalid or expired pairing code.</b>\n\nPlease open your <a href="https://voicespread-app.vercel.app/dashboard">VoiceSpread Dashboard</a> and tap <b>Open in Telegram App (1-Tap)</b> to generate an active code.\n\n💡 <i>Or reply with your login email address to pair directly.</i>',
        parse_mode: 'HTML',
      });
      return { processed: false, action: 'INVALID_PAIR_CODE' };
    }

    // Unbind this Telegram chat/user from any other account to satisfy unique constraints
    await prisma.user.updateMany({
      where: {
        OR: [{ telegramChatId }, { telegramUserId }],
        id: { not: user.id },
      },
      data: {
        telegramChatId: null,
        telegramUserId: null,
      },
    });

    await prisma.user.update({
      where: { id: user.id },
      data: {
        telegramChatId,
        telegramUserId,
        telegramPairCode: null,
        telegramPairExpiry: null,
      },
    });

    await tgApi('sendMessage', {
      chat_id: telegramChatId.toString(),
      text: `🎉 <b>Account Paired Successfully!</b>\n\nWelcome aboard, <b>${escapeHtml(user.name || 'Founder')}</b>! 🚀\n\nYour Telegram is now linked to VoiceSpread.\n🎙️ <b>Send a 15–60s voice note</b> anytime. VoiceSpread will transcribe it, apply your Brand Voice, and deliver an algorithm-optimized post + 5-slide carousel for you to review and publish in 1 tap!`,
      parse_mode: 'HTML',
    });

    return { processed: true, action: 'PAIRED_SUCCESS' };
  }

  // --------------------------------------------------------------------------
  // 4. Process Multi-Input Feature Launches & Company Dates (/milestone, /feature, links)
  // --------------------------------------------------------------------------
  if (update.message?.text) {
    const msg = update.message;
    const textContent = (msg.text || '').trim();
    const telegramChatId = BigInt(msg.chat.id);
    const telegramUserId = BigInt(msg.from?.id || msg.chat.id);

    // Check if user replied with an email address to pair or switch accounts
    const isEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(textContent);
    if (isEmail) {
      const targetEmail = textContent.toLowerCase().trim();
      const matchedUser = await prisma.user.findUnique({
        where: { email: targetEmail },
      });

      if (matchedUser) {
        // Unbind from any other user holding this Telegram chat
        await prisma.user.updateMany({
          where: {
            OR: [{ telegramChatId }, { telegramUserId }],
            id: { not: matchedUser.id },
          },
          data: {
            telegramChatId: null,
            telegramUserId: null,
          },
        });

        await prisma.user.update({
          where: { id: matchedUser.id },
          data: {
            telegramChatId,
            telegramUserId,
            telegramPairCode: null,
            telegramPairExpiry: null,
          },
        });

        await tgApi('sendMessage', {
          chat_id: telegramChatId.toString(),
          text: `🎉 <b>Account Paired Successfully with ${escapeHtml(matchedUser.email)}!</b>\n\nWelcome aboard, <b>${escapeHtml(matchedUser.name || 'Founder')}</b>! 🚀\n\n🎙️ Send a 15–60s voice note anytime to automatically draft LinkedIn posts, 𝕏 threads, and 1080x1350 Save-Magnet carousels.`,
          parse_mode: 'HTML',
        });
        return { processed: true, action: 'PAIRED_VIA_EMAIL' };
      } else {
        await tgApi('sendMessage', {
          chat_id: telegramChatId.toString(),
          text: `❌ No VoiceSpread account found for <code>${escapeHtml(targetEmail)}</code>.\n\nPlease check the spelling or sign up at <a href="https://voicespread-app.vercel.app">VoiceSpread</a> first.`,
          parse_mode: 'HTML',
        });
        return { processed: false, action: 'EMAIL_NOT_FOUND' };
      }
    }

    let user = await prisma.user.findFirst({
      where: { telegramChatId },
    });

    if (!user) {
      // Guide unpaired user
      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: '👋 <b>Your Telegram is not paired yet.</b>\n\nPlease pair your account to start capturing voice notes:\n1️⃣ Open your <a href="https://voicespread-app.vercel.app/dashboard">VoiceSpread Dashboard</a>\n2️⃣ Click <b>📲 Pair Telegram Bot</b> and tap <b>Open in Telegram App (1-Tap)</b>\n\n💡 <i>Or reply here with your VoiceSpread login email to pair instantly!</i>',
        parse_mode: 'HTML',
      });
      return { processed: false, action: 'UNPAIRED_TEXT' };
    }

    // --------------------------------------------------------------------------
    // Commands: Profile, Region, Festive Calendar & Info Editing
    // --------------------------------------------------------------------------

    // 0. /stop, /pause, /halt, or text like 'stop', 'stopp', 'pause', 'stop generating'
    const isStopRequest =
      textContent === '/stop' ||
      textContent === '/pause' ||
      textContent === '/halt' ||
      /^(stop+|pause|halt|stop generating|stop posts|cancel)$/i.test(textContent);

    if (isStopRequest) {
      const currentCfg = (user.autopilotConfig as any) || {};
      const updatedCfg = {
        ...currentCfg,
        enabled: false,
        xEngine: { ...(currentCfg.xEngine || {}), enabled: false },
        personalEngine: { ...(currentCfg.personalEngine || {}), enabled: false },
        companyEngine: { ...(currentCfg.companyEngine || {}), enabled: false },
      };

      await prisma.user.update({
        where: { id: user.id },
        data: { autopilotConfig: updatedCfg as any },
      });

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: '🛑 <b>Autopilot & Post Generation Paused!</b>\n\n' +
          'All automated post drafting and scheduled background drops have been immediately halted.\n\n' +
          '• <b>𝕏 Engine:</b> ⏸ Paused\n' +
          '• <b>Personal Profile:</b> ⏸ Paused\n' +
          '• <b>Company Page:</b> ⏸ Paused\n\n' +
          '💡 <i>To resume later, send <code>/start</code> or toggle Autopilot back on in your <a href="https://voicespread-app.vercel.app/dashboard">VoiceSpread Dashboard</a>.</i>',
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [
              { text: '▶️ Resume Autopilot', callback_data: 'autopilot_toggle' },
              { text: '⚙️ Configure in Dashboard', url: 'https://voicespread-app.vercel.app/dashboard' },
            ],
          ],
        },
      });

      return { processed: true, action: 'AUTOPILOT_STOPPED_BY_COMMAND' };
    }

    // 1. /profile, /settings, /edit — Full Profile Overview & Quick Actions
    if (textContent === '/profile' || textContent === '/settings' || textContent === '/edit') {
      const brain = await prisma.brandBrain.findUnique({ where: { userId: user.id } });
      const currentPos = (brain as any)?.logoPlacement || (user as any)?.logoPlacement || 'TOP_LEFT';
      const currentLogo = (brain as any)?.companyLogoUrl || (user as any)?.companyLogoUrl;
      const targetCountry = (brain as any)?.targetCountry || (user as any)?.targetCountry || 'INDIA';
      const holidays: FestiveHoliday[] = (brain as any)?.festiveHolidays || (user as any)?.festiveHolidays || getHolidaysForRegion(targetCountry);
      const activeHolidays = holidays.filter((h) => h.enabled);
      const pillars = brain?.corePillars && brain.corePillars.length > 0 ? brain.corePillars : ['Engineering', 'Growth', 'Product Strategy'];

      const posLabels: Record<string, string> = {
        TOP_LEFT: 'Top Left ↖️',
        TOP_RIGHT: 'Top Right ↗️',
        BOTTOM_RIGHT: 'Bottom Right ↘️',
      };

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: `👤 <b>Founder Profile & BrandBrain Settings</b>\n\n` +
          `💼 <b>Headline:</b> ${escapeHtml(brain?.headline || 'Founder & CEO')}\n` +
          `🎯 <b>Target Audience (ICP):</b> ${escapeHtml(brain?.targetAudience || 'B2B Founders & Tech Leaders')}\n` +
          `🏛️ <b>3 Pillars:</b> ${escapeHtml(pillars.join(' • '))}\n` +
          `🖼️ <b>1:1 Logo:</b> ${currentLogo ? '✅ Active' : '❌ Not configured'} (<code>${posLabels[currentPos] || currentPos}</code>)\n` +
          `🌍 <b>Region:</b> <b>${targetCountry}</b>\n` +
          `🎉 <b>Festive Posts:</b> ${activeHolidays.length} active holidays (e.g. ${activeHolidays.slice(0, 2).map((h) => h.name).join(', ')})\n\n` +
          `<b>Quick Edit Commands:</b>\n` +
          `• <code>/set_headline &lt;new headline&gt;</code>\n` +
          `• <code>/set_audience &lt;new audience&gt;</code>\n` +
          `• <code>/set_pillars &lt;P1&gt; | &lt;P2&gt; | &lt;P3&gt;</code>\n` +
          `• <code>/holiday &lt;Name&gt; | &lt;YYYY-MM-DD&gt; [| &lt;Theme&gt;]</code>\n` +
          `• <code>/festive</code> or <code>/festive_draft</code>\n` +
          `• Send any photo to update your 1:1 logo\n\n` +
          `👇 <b>Tap below to switch your target region:</b>`,
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [
              { text: `${targetCountry === 'INDIA' ? '✓ ' : ''}🇮🇳 India`, callback_data: 'set_region:INDIA' },
              { text: `${targetCountry === 'USA' ? '✓ ' : ''}🇺🇸 USA`, callback_data: 'set_region:USA' },
              { text: `${targetCountry === 'CANADA' ? '✓ ' : ''}🇨🇦 Canada`, callback_data: 'set_region:CANADA' },
            ],
            [
              { text: `${targetCountry === 'UK' ? '✓ ' : ''}🇬🇧 UK`, callback_data: 'set_region:UK' },
              { text: `${targetCountry === 'GLOBAL' ? '✓ ' : ''}🌐 Global`, callback_data: 'set_region:GLOBAL' },
            ],
            [
              { text: '📅 View Holidays', callback_data: 'view_holidays' },
              { text: '✨ Draft Festive Post', callback_data: 'draft_festive' },
            ],
          ],
        },
      });

      return { processed: true, action: 'SENT_PROFILE_OVERVIEW' };
    }

    // 2. /set_region <REGION> — Set Target Country and Regional Festivals
    if (textContent.startsWith('/set_region')) {
      const regionParam = textContent.replace('/set_region', '').trim().toUpperCase();
      const validRegions = ['INDIA', 'USA', 'CANADA', 'UK', 'GLOBAL'];

      if (!validRegions.includes(regionParam)) {
        await tgApi('sendMessage', {
          chat_id: telegramChatId.toString(),
          text: `⚠️ <b>Invalid Region.</b>\nPlease choose one of: <code>INDIA</code>, <code>USA</code>, <code>CANADA</code>, <code>UK</code>, <code>GLOBAL</code>.\n\nExample: <code>/set_region INDIA</code>`,
          parse_mode: 'HTML',
        });
        return { processed: false, action: 'INVALID_REGION_PARAM' };
      }

      const holidays = getHolidaysForRegion(regionParam);
      await prisma.brandBrain.updateMany({
        where: { userId: user.id },
        data: { targetCountry: regionParam, festiveHolidays: holidays as any } as any,
      });
      await prisma.user.update({
        where: { id: user.id },
        data: { targetCountry: regionParam, festiveHolidays: holidays as any } as any,
      });

      // Synchronize into BrandMilestones
      for (const h of holidays) {
        const parsedDate = new Date(h.date);
        if (!isNaN(parsedDate.getTime())) {
          const existing = await prisma.brandMilestone.findFirst({
            where: { userId: user.id, title: h.name, eventType: 'FESTIVE' },
          });
          if (existing) {
            await prisma.brandMilestone.update({
              where: { id: existing.id },
              data: { date: parsedDate, postPrompt: h.promptHint, isActive: true },
            });
          } else {
            await prisma.brandMilestone.create({
              data: {
                userId: user.id,
                title: h.name,
                eventType: 'FESTIVE',
                date: parsedDate,
                postPrompt: h.promptHint,
                description: `Observed celebration for ${regionParam}`,
                isActive: true,
              },
            });
          }
        }
      }

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: `✅ <b>Region Updated to ${regionParam}!</b>\n\nRegional festive calendar loaded into your PostgreSQL database. Send <code>/festive</code> to view or <code>/festive_draft</code> to generate an authentic founder celebration post.`,
        parse_mode: 'HTML',
      });

      return { processed: true, action: `SET_REGION_COMMAND_${regionParam}` };
    }

    // 3. /holiday <Name> | <YYYY-MM-DD> [| <Prompt Hint>] — Add or Update Holiday
    if (textContent.startsWith('/holiday')) {
      const payload = textContent.replace('/holiday', '').trim();
      const [name, dateStr, promptHint] = payload.split('|').map((s) => s.trim());

      if (!name || !dateStr) {
        await tgApi('sendMessage', {
          chat_id: telegramChatId.toString(),
          text: `⚠️ <b>Format Error:</b>\nUsage: <code>/holiday &lt;Name&gt; | &lt;YYYY-MM-DD&gt; [| &lt;Theme / Prompt Hint&gt;]</code>\n\nExample: <code>/holiday Happy Diwali | 2026-11-08 | Celebrating customer trust</code>`,
          parse_mode: 'HTML',
        });
        return { processed: false, action: 'INVALID_HOLIDAY_FORMAT' };
      }

      const parsedDate = new Date(dateStr);
      if (isNaN(parsedDate.getTime())) {
        await tgApi('sendMessage', {
          chat_id: telegramChatId.toString(),
          text: `⚠️ <b>Invalid Date:</b> Please use <code>YYYY-MM-DD</code> format (e.g. <code>2026-11-08</code>).`,
          parse_mode: 'HTML',
        });
        return { processed: false, action: 'INVALID_DATE_FORMAT' };
      }

      const brain = await prisma.brandBrain.findUnique({ where: { userId: user.id } });
      const currentHolidays: FestiveHoliday[] =
        (brain as any)?.festiveHolidays || (user as any)?.festiveHolidays || [];

      const newHoliday: FestiveHoliday = {
        id: `custom_${Date.now()}`,
        name,
        date: dateStr,
        region: 'CUSTOM',
        enabled: true,
        promptHint: promptHint || undefined,
      };

      const updatedHolidays = [...currentHolidays.filter((h) => h.name.toLowerCase() !== name.toLowerCase()), newHoliday];

      await prisma.brandBrain.updateMany({
        where: { userId: user.id },
        data: { festiveHolidays: updatedHolidays as any } as any,
      });
      await prisma.user.update({
        where: { id: user.id },
        data: { festiveHolidays: updatedHolidays as any } as any,
      });

      // Sync into BrandMilestones
      const existing = await prisma.brandMilestone.findFirst({
        where: { userId: user.id, title: name, eventType: 'FESTIVE' },
      });
      if (existing) {
        await prisma.brandMilestone.update({
          where: { id: existing.id },
          data: { date: parsedDate, postPrompt: promptHint || null, isActive: true },
        });
      } else {
        await prisma.brandMilestone.create({
          data: {
            userId: user.id,
            title: name,
            eventType: 'FESTIVE',
            date: parsedDate,
            postPrompt: promptHint || null,
            description: `Founder-confirmed festive celebration`,
            isActive: true,
          },
        });
      }

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: `🎉 <b>Festive Celebration Added & Saved to Database!</b>\n\n` +
          `<b>Festival:</b> ${escapeHtml(name)}\n` +
          `<b>Date:</b> <code>${dateStr}</code>\n` +
          `${promptHint ? `<b>Theme:</b> <i>${escapeHtml(promptHint)}</i>\n` : ''}\n` +
          `Tap below to draft an announcement right now:`,
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [{ text: `✨ Draft ${name} Post`, callback_data: `draft_festive:${newHoliday.id}` }],
          ],
        },
      });

      return { processed: true, action: `SAVED_HOLIDAY_${name}` };
    }

    // 4. /holidays or /festive — List Active Holidays
    if (textContent === '/holidays' || textContent === '/festive') {
      const brain = await prisma.brandBrain.findUnique({ where: { userId: user.id } });
      const targetCountry = (brain as any)?.targetCountry || (user as any)?.targetCountry || 'INDIA';
      const holidays: FestiveHoliday[] =
        (brain as any)?.festiveHolidays || (user as any)?.festiveHolidays || getHolidaysForRegion(targetCountry);

      const holidayLines = holidays
        .map((h) => `${h.enabled ? '✅' : '⚪'} <b>${escapeHtml(h.name)}</b> — <code>${h.date}</code>${h.region === 'CUSTOM' ? ' <i>(Custom)</i>' : ''}`)
        .join('\n');

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: `🎉 <b>Your Observed Festive Calendar (${targetCountry})</b>\n\n` +
          `${holidayLines || 'No holidays registered yet.'}\n\n` +
          `📝 <b>To add any festival:</b>\n` +
          `<code>/holiday &lt;Name&gt; | &lt;YYYY-MM-DD&gt; [| &lt;Prompt Hint&gt;]</code>\n\n` +
          `🎯 <b>To generate an authentic founder celebration post:</b>\n` +
          `Send <code>/festive_draft</code> or tap below:`,
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [{ text: '✨ Draft Upcoming Festive Post', callback_data: 'draft_festive' }],
          ],
        },
      });

      return { processed: true, action: 'SENT_HOLIDAYS_LIST' };
    }

    // 5. /festive_draft [optional holiday name] — Trigger Instant Festive Post Draft
    if (textContent.startsWith('/festive_draft')) {
      const queryName = textContent.replace('/festive_draft', '').trim();
      const brain = await prisma.brandBrain.findUnique({ where: { userId: user.id } });
      const targetCountry = (brain as any)?.targetCountry || (user as any)?.targetCountry || 'INDIA';
      const holidays: FestiveHoliday[] =
        (brain as any)?.festiveHolidays || (user as any)?.festiveHolidays || getHolidaysForRegion(targetCountry);

      const activeHolidays = holidays.filter((h) => h.enabled);
      const chosenHoliday = queryName
        ? holidays.find((h) => h.name.toLowerCase().includes(queryName.toLowerCase())) || activeHolidays[0]
        : activeHolidays[0] || {
          name: targetCountry === 'INDIA' ? 'Happy Diwali' : 'Merry Christmas',
          promptHint: 'Reflecting on craftsmanship, grit, and gratitude for customers and team.',
        };

      // Enforce Subscription Tier Limit
      const limitCheck = await checkUserGenerationLimit(user.id, user.tier || 'TRIAL');
      if (!limitCheck.allowed) {
        await tgApi('sendMessage', {
          chat_id: telegramChatId.toString(),
          text: `⚠️ <b>Daily Post Creation Limit Reached (${limitCheck.todayCount}/${limitCheck.dailyLimit})</b>\n\n` +
            `You have generated all ${limitCheck.dailyLimit} posts available today for your <b>${escapeHtml(limitCheck.tierName)}</b> plan.\n\n` +
            `👉 Upgrade your plan in your <a href="https://voicespread-app.vercel.app/dashboard">VoiceSpread Dashboard</a> for higher daily capacity, or come back tomorrow (00:00 UTC).`,
          parse_mode: 'HTML',
        });
        return { processed: false, action: 'DAILY_POST_LIMIT_REACHED' };
      }

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: `🎆 <b>Crafting Festive Post for "${escapeHtml(chosenHoliday.name)}"...</b>\n\nSynthesizing 3 founder archetypes (Contrarian, Story, Playbook) and generating 5-slide carousel with your 1:1 logo badge.`,
        parse_mode: 'HTML',
      });

      const prompt = buildFestivePrompt(chosenHoliday.name, chosenHoliday.promptHint);

      const postId = await runFullDraftAndApprovalPipeline({
        userId: user.id,
        transcription: prompt,
        trendHeadline: `Festive Celebration: ${chosenHoliday.name}`,
      });

      return { processed: true, action: `DRAFTED_FESTIVE_COMMAND_${postId}` };
    }

    // 6. /set_headline <new headline>
    if (textContent.startsWith('/set_headline')) {
      const newHeadline = textContent.replace('/set_headline', '').trim();
      if (!newHeadline) {
        await tgApi('sendMessage', {
          chat_id: telegramChatId.toString(),
          text: '⚠️ Usage: <code>/set_headline &lt;Your new LinkedIn Headline&gt;</code>',
          parse_mode: 'HTML',
        });
        return { processed: false, action: 'EMPTY_HEADLINE' };
      }

      await prisma.brandBrain.updateMany({
        where: { userId: user.id },
        data: { headline: newHeadline },
      });

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: `✅ <b>Headline Updated in Database!</b>\n\nNew Headline:\n<i>${escapeHtml(newHeadline)}</i>`,
        parse_mode: 'HTML',
      });

      return { processed: true, action: 'UPDATED_HEADLINE' };
    }

    // 7. /set_audience <new audience>
    if (textContent.startsWith('/set_audience')) {
      const newAudience = textContent.replace('/set_audience', '').trim();
      if (!newAudience) {
        await tgApi('sendMessage', {
          chat_id: telegramChatId.toString(),
          text: '⚠️ Usage: <code>/set_audience &lt;Your target ICP audience&gt;</code>',
          parse_mode: 'HTML',
        });
        return { processed: false, action: 'EMPTY_AUDIENCE' };
      }

      await prisma.brandBrain.updateMany({
        where: { userId: user.id },
        data: { targetAudience: newAudience },
      });

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: `✅ <b>Target Audience (ICP) Updated in Database!</b>\n\nNew Target Audience:\n<i>${escapeHtml(newAudience)}</i>`,
        parse_mode: 'HTML',
      });

      return { processed: true, action: 'UPDATED_AUDIENCE' };
    }

    // 8. /set_pillars <Pillar 1> | <Pillar 2> | <Pillar 3>
    if (textContent.startsWith('/set_pillars')) {
      const payload = textContent.replace('/set_pillars', '').trim();
      const pillars = payload.split('|').map((s) => s.trim()).filter(Boolean).slice(0, 3);

      if (pillars.length === 0) {
        await tgApi('sendMessage', {
          chat_id: telegramChatId.toString(),
          text: '⚠️ Usage: <code>/set_pillars &lt;Pillar 1&gt; | &lt;Pillar 2&gt; | &lt;Pillar 3&gt;</code>',
          parse_mode: 'HTML',
        });
        return { processed: false, action: 'EMPTY_PILLARS' };
      }

      await prisma.brandBrain.updateMany({
        where: { userId: user.id },
        data: { corePillars: pillars },
      });

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: `✅ <b>3 Content Pillars Updated in Database!</b>\n\n${pillars.map((p, i) => `${i + 1}. <b>${escapeHtml(p)}</b>`).join('\n')}`,
        parse_mode: 'HTML',
      });

      return { processed: true, action: 'UPDATED_PILLARS' };
    }

    // 9. /autopilot or /mode — Control Panel for Mode 1 vs Mode 2 Autopilot
    if (textContent === '/autopilot' || textContent.startsWith('/autopilot') || textContent === '/mode') {
      const userRecord = await prisma.user.findUnique({ where: { id: user.id } });
      const cfg: AutopilotConfig = (userRecord as any)?.autopilotConfig || {
        enabled: false,
        approvalMode: 'HIL',
        cadence: 'MON_TO_FRI',
        generationTime: '06:00',
        publishTime: '08:30',
        timezone: 'America/New_York',
        minQualityScore: 8.0,
      };

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: '🤖 <b>VoiceSpread Ghostwriter: Mode 1 & Mode 2 Settings</b>\n\n' +
          '🎙 <b>Mode 1 (Active):</b> Send any 15-60s voice memo or text rant anytime ➔ AI writes 3 executive archetypes + 5-slide carousel.\n\n' +
          '🚀 <b>Mode 2 (Zero-Input Autopilot):</b> AI autonomously searches trending topics based on your company context and past 15 posts, checks safety (no politics/controversy), and crafts posts with a Critic score &gt;= 8.0.\n\n' +
          '<b>Current Autopilot Status:</b> ' + (cfg.enabled ? '🟢 Active' : '⚪ Not Enabled') + '\n' +
          '<b>Active Mode:</b> ' + (cfg.approvalMode === 'HIL' ? '🅰️ Option A (Human Approval)' : '🅱️ Option B (Autonomous Auto-Publish)') + '\n\n' +
          '<b>Select an option to configure:</b>',
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [
              { text: '🅰️ Option A: Human-in-the-Loop', callback_data: 'autopilot_mode:HIL' },
              { text: '🅱️ Option B: 100% Autonomous', callback_data: 'autopilot_mode:AUTONOMOUS' },
            ],
            [
              { text: '⚙️ Configure Cadence & Timing', callback_data: 'autopilot_cadence:MON_TO_FRI' },
            ],
            [
              { text: '⚡ Run Test Autopilot Draft Now', callback_data: 'autopilot_test_now' },
            ],
          ],
        },
      });

      return { processed: true, action: 'SENT_AUTOPILOT_CONTROL_PANEL' };
    }


    // A. Logo Settings & Placement: /logo
    if (textContent === '/logo' || textContent.startsWith('/logo')) {
      const currentBrain = await prisma.brandBrain.findUnique({ where: { userId: user.id } });
      const currentPos = (currentBrain as any)?.logoPlacement || (user as any)?.logoPlacement || 'TOP_LEFT';
      const currentLogo = (currentBrain as any)?.companyLogoUrl || (user as any)?.companyLogoUrl;

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: `🖼️ <b>Brand Logo & Placement Settings</b>\n\n` +
          `<b>Logo Status:</b> ${currentLogo ? '✅ Configured (1:1 Badge)' : '❌ No logo uploaded yet'}\n` +
          `<b>Active Placement:</b> <code>${currentPos}</code>\n\n` +
          `📸 <b>To add or update your logo:</b> Simply send an image or photo directly to this chat.\n\n` +
          `🎯 <b>Select Logo Placement on 1080x1350 Carousels:</b>`,
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [
              { text: `${currentPos === 'TOP_LEFT' ? '✓ ' : ''}↖️ Top Left (Standard)`, callback_data: 'set_logo_pos:TOP_LEFT' },
              { text: `${currentPos === 'TOP_RIGHT' ? '✓ ' : ''}↗️ Top Right`, callback_data: 'set_logo_pos:TOP_RIGHT' },
            ],
            [
              { text: `${currentPos === 'BOTTOM_RIGHT' ? '✓ ' : ''}↘️ Bottom Right (Footer)`, callback_data: 'set_logo_pos:BOTTOM_RIGHT' },
              { text: `${currentPos === 'NONE' ? '✓ ' : ''}🚫 No Logo (Clean)`, callback_data: 'set_logo_pos:NONE' },
            ],
          ],
        },
      });

      return { processed: true, action: 'SENT_LOGO_SETTINGS' };
    }

    // B. Company Milestone / Special Date: /milestone <Date> | <Title> | <Hook>
    // e.g. "/milestone 2024-04-12 | Company Launch Day | 2 years ago we shipped our first commit..."
    if (textContent.startsWith('/milestone')) {
      const payload = textContent.replace('/milestone', '').trim();
      const [dateStr, title, postPrompt] = payload.split('|').map((s) => s.trim());

      const parsedDate = dateStr ? new Date(dateStr) : new Date();
      const milestone = await prisma.brandMilestone.create({
        data: {
          userId: user.id,
          title: title || 'Company Milestone',
          eventType: 'MILESTONE',
          date: isNaN(parsedDate.getTime()) ? new Date() : parsedDate,
          postPrompt: postPrompt || null,
        },
      });

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: `📅 <b>Company Milestone Saved!</b>\n\n<b>Title:</b> ${escapeHtml(milestone.title)}\n<b>Date:</b> ${milestone.date.toDateString()}\n\nGo-Online will automatically draft an anniversary & celebration post when this date approaches!`,
        parse_mode: 'HTML',
      });

      return { processed: true, action: 'SAVED_MILESTONE' };
    }

    // B. Feature Announcement from URL or Chat: /feature <info>, pasting http(s) link, or plain text thought
    const isUrl = /^https?:\/\//i.test(textContent);
    const isFeatureCommand = textContent.startsWith('/feature');
    const isPlainThought = !textContent.startsWith('/') && !isUrl;

    if (isFeatureCommand || isUrl || isPlainThought) {
      const rawInfo = isFeatureCommand ? textContent.replace('/feature', '').trim() : textContent;

      // Hard Limit 2: Text Take Cap (Max 100 words / ~4-5 sentences / 700 characters)
      if (!isUrl) {
        const words = rawInfo.split(/\s+/).filter(Boolean);
        const chars = rawInfo.length;

        if (words.length > 100 || chars > 700) {
          await tgApi('sendMessage', {
            chat_id: telegramChatId.toString(),
            text: `📝 <b>Text Input Exceeds Limit (${words.length} words / ${chars} chars)</b>\n\n` +
              `VoiceSpread is optimized to turn <b>4–5 sentence founder takes (max 100 words / 700 chars)</b> into category-defining carousels and threads.\n\n` +
              `Long essays dilute hook velocity and exhaust API token quotas.\n\n` +
              `💡 <i>Please trim your take to 4–5 core sentences and send again!</i>`,
            parse_mode: 'HTML',
          }).catch((err) => console.warn('[Telegram Router] sendMessage text limit warning error:', err));
          return { processed: false, action: 'TEXT_EXCEEDED_100_WORDS_LIMIT' };
        }
      }

      // Security Gate: Block Prompt Injections & Strip Meta-Scaffolding from Text
      const textInspection = inspectAndSanitizeInput(rawInfo);
      if (!textInspection.isSafe) {
        await tgApi('sendMessage', {
          chat_id: telegramChatId.toString(),
          text: '⚠️ <b>Prompt Injection Blocked</b>\n\nYour feature text contained disallowed override patterns. Please provide standard product release notes or changelog descriptions.',
          parse_mode: 'HTML',
        });
        return { processed: false, action: 'TEXT_PROMPT_INJECTION_BLOCKED' };
      }
      const safeRawInfo = textInspection.sanitizedText;

      // Enforce Subscription Tier Limit
      const limitCheck = await checkUserGenerationLimit(user.id, user.tier || 'TRIAL');
      if (!limitCheck.allowed) {
        await tgApi('sendMessage', {
          chat_id: telegramChatId.toString(),
          text: `⚠️ <b>Daily Post Creation Limit Reached (${limitCheck.todayCount}/${limitCheck.dailyLimit})</b>\n\n` +
            `You have generated all ${limitCheck.dailyLimit} posts available today for your <b>${escapeHtml(limitCheck.tierName)}</b> plan.\n\n` +
            `👉 Upgrade your plan in your <a href="https://voicespread-app.vercel.app/dashboard">VoiceSpread Dashboard</a> for higher daily capacity, or come back tomorrow (00:00 UTC).`,
          parse_mode: 'HTML',
        });
        return { processed: false, action: 'DAILY_POST_LIMIT_REACHED' };
      }

      const title = isUrl ? `Feature Doc from ${new URL(textContent).hostname}` : (safeRawInfo.slice(0, 50) + '...');

      const feature = await prisma.featureInput.create({
        data: {
          userId: user.id,
          sourceType: isUrl ? 'URL' : 'CHAT',
          title,
          rawContent: safeRawInfo,
          sourceUrl: isUrl ? textContent : null,
          status: 'PROCESSED',
          keyBenefits: ['Velocity upgrade', 'Self-serve automation'],
        },
      });

      // Automatically trigger 3-archetype draft pipeline based on the new feature launch
      const postId = await runFullDraftAndApprovalPipeline({
        userId: user.id,
        transcription: `Announcing our newest product capability: ${safeRawInfo}. Solves key bottlenecks and accelerates workflow.`,
        trendHeadline: `New Feature Launch: ${title}`,
      });

      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: `🚀 <b>New Feature Stored & LinkedIn Draft Generated!</b>\n\nFeature: <i>${escapeHtml(title)}</i>\n\nDrafts and a 5-slide announcement carousel have been sent above for your 1-tap review.`,
        parse_mode: 'HTML',
      });

      return { processed: true, action: `FEATURE_STORED_AND_DRAFTED_${postId}` };
    }
  }

  return { processed: false, action: 'IGNORED_MESSAGE' };
}
