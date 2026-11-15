/**
 * X (Twitter) Media Pipeline
 * Handles binary image uploads for 16:9 Obsidian Code Terminal Cards & Carousel Covers.
 * Supports both modern Twitter API v2 media upload flow and v1.1 multipart fallback.
 * Automatically attaches accessibility/algorithmic metadata.
 */

export async function uploadMediaToX(params: {
  imageBuffer: Buffer;
  mimeType?: string;
  altText?: string;
  accessToken: string;
}): Promise<string> {
  const { imageBuffer, mimeType = 'image/png', altText, accessToken } = params;

  let mediaId: string | null = null;
  let lastError: string | null = null;

  // Path A: Modern X API v2 Chunked Media Flow (requires media.write scope)
  try {
    const initRes = await fetch('https://api.twitter.com/2/media/upload/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        media_type: mimeType,
        total_bytes: imageBuffer.length,
        media_category: 'tweet_image',
      }),
    });

    if (initRes.ok) {
      const initData = await initRes.json();
      const v2MediaId = initData.data?.id || initData.media_id_string;

      if (v2MediaId) {
        // Step 2: Append Chunk
        const appendFormData = new FormData();
        appendFormData.append('media', new Blob([new Uint8Array(imageBuffer)], { type: mimeType }));
        appendFormData.append('segment_index', '0');

        const appendRes = await fetch(`https://api.twitter.com/2/media/upload/${v2MediaId}/append`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          body: appendFormData,
        });

        if (appendRes.ok || appendRes.status === 204) {
          // Step 3: Finalize
          const finalizeRes = await fetch(`https://api.twitter.com/2/media/upload/${v2MediaId}/finalize`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          });

          if (finalizeRes.ok) {
            mediaId = v2MediaId;
          }
        }
      }
    } else {
      lastError = `v2 initialize returned ${initRes.status}: ${await initRes.text()}`;
    }
  } catch (v2Err: any) {
    lastError = `v2 upload exception: ${v2Err?.message || v2Err}`;
  }

  // Path B: Fallback to v1.1 Media Upload
  if (!mediaId) {
    try {
      const formData = new FormData();
      formData.append('media', new Blob([new Uint8Array(imageBuffer)], { type: mimeType }));

      const uploadRes = await fetch('https://upload.twitter.com/1.1/media/upload.json', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        body: formData,
      });

      if (uploadRes.ok) {
        const uploadData = await uploadRes.json();
        mediaId = uploadData.media_id_string;
      } else {
        const errorBody = await uploadRes.text();
        lastError = `v1.1 upload returned ${uploadRes.status}: ${errorBody}`;
      }
    } catch (v1Err: any) {
      lastError = `v1.1 upload exception: ${v1Err?.message || v1Err}`;
    }
  }

  if (!mediaId) {
    throw new Error(
      `X media upload failed: ${lastError}. (Note: 𝕏 requires 'media.write' scope to attach images to tweets. If 403, please reconnect your 𝕏 account).`
    );
  }

  // Attach Alt Text (Algorithmic indexation & screen-reader accessibility)
  if (altText && mediaId) {
    try {
      await fetch('https://upload.twitter.com/1.1/media/metadata/create.json', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          media_id: mediaId,
          alt_text: { text: altText.slice(0, 1000) },
        }),
      });
    } catch (altErr) {
      console.warn('[X Media] Alt-text attachment warning (non-fatal):', altErr);
    }
  }

  return mediaId;
}
