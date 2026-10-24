/**
 * Enterprise Telegram Bot API Helper & Formatter
 * - Strictly uses parse_mode: "HTML" (Markdown breaks on unescaped characters)
 * - Escapes &, <, > safely in user strings
 * - Strictly validates callback_data byte limits (<64 bytes)
 */

export interface InlineKeyboardButton {
  text: string;
  callback_data: string;
}

export interface SendMessageOptions {
  chat_id: string | number | bigint;
  text: string;
  parse_mode?: 'HTML';
  link_preview_options?: {
    is_disabled?: boolean;
    url?: string;
    prefer_small_media?: boolean;
    prefer_large_media?: boolean;
    show_above_text?: boolean;
  };
  reply_markup?: {
    inline_keyboard: InlineKeyboardButton[][];
  };
}

/**
 * Escapes characters that break Telegram HTML parse mode.
 */
export function escapeHtml(text: string): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Validates that Telegram callback_data strings do not exceed 64 bytes.
 */
export function validateCallbackData(callbackData: string): boolean {
  return Buffer.byteLength(callbackData, 'utf8') <= 64;
}

/**
 * Sends a raw request to the Telegram Bot API.
 */
export async function tgApi<T = unknown>(method: string, payload: Record<string, unknown>): Promise<T> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    throw new Error('TELEGRAM_BOT_TOKEN is not defined in environment.');
  }

  // Handle BigInt serialization safely
  const serialized = JSON.stringify(payload, (_key, value) =>
    typeof value === 'bigint' ? value.toString() : value
  );

  // If dummy token, simulate instant success
  if (token.startsWith('123456789:dummy') || token.includes('dummy')) {
    return { ok: true, result: { message_id: Math.floor(Math.random() * 100000) } } as T;
  }

  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: serialized,
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`Telegram API [${method}] failed (${res.status}): ${errorBody}`);
  }

  return (await res.json()) as T;
}

/**
 * Sends the unified approval card with 1-tap inline keyboard buttons to the founder.
 */
export async function sendUnifiedApprovalToTelegram(params: {
  chatId: string | number | bigint;
  postId: string;
  postText: string;
  activeArchetype: 'A' | 'B' | 'C';
  previewImageUrl?: string;
}): Promise<{ ok: boolean; message_id?: number }> {
  const { chatId, postId, postText, activeArchetype, previewImageUrl } = params;

  // Build inline keyboard with <=64 byte callback_data
  const keyboard: InlineKeyboardButton[][] = [
    [
      { text: activeArchetype === 'A' ? '🔘 A: Contrarian' : 'A: Contrarian', callback_data: `v:A:${postId}` },
      { text: activeArchetype === 'B' ? '🔘 B: Story' : 'B: Story', callback_data: `v:B:${postId}` },
      { text: activeArchetype === 'C' ? '🔘 C: Playbook' : 'C: Playbook', callback_data: `v:C:${postId}` },
    ],
    [
      { text: '🔄 Re-roll Template', callback_data: `re_img:${postId}` },
      { text: '❌ Remove Media', callback_data: `del_img:${postId}` },
    ],
    [
      { text: '🚀 Approve & Schedule', callback_data: `ap:${postId}` },
    ],
  ];

  // Verify byte lengths
  for (const row of keyboard) {
    for (const btn of row) {
      if (!validateCallbackData(btn.callback_data)) {
        throw new Error(`Telegram callback_data exceeds 64 bytes: ${btn.callback_data}`);
      }
    }
  }

  const messageOptions: SendMessageOptions = {
    chat_id: typeof chatId === 'bigint' ? chatId.toString() : chatId,
    text: `<b>🚀 LinkedIn Post Draft Ready</b>\n\n${escapeHtml(postText)}`,
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: keyboard,
    },
    ...(previewImageUrl
      ? {
          link_preview_options: {
            url: previewImageUrl,
            prefer_large_media: true,
            show_above_text: true,
          },
        }
      : {}),
  };

  const response = await tgApi<{ ok: boolean; result?: { message_id: number } }>(
    'sendMessage',
    messageOptions as unknown as Record<string, unknown>
  );

  return { ok: response.ok, message_id: response.result?.message_id };
}
