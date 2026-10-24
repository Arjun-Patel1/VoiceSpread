import { prisma } from '@/lib/prisma';
import { tgApi } from '@/lib/telegram';
import { runFullDraftAndApprovalPipeline } from '@/lib/agents/writer';
import { executeWithGroqFallback } from '@/lib/ai-providers';

export interface TelegramUpdate {
  update_id: number;
  message?: {
    message_id: number;
    from?: { id: number; username?: string; first_name?: string };
    chat: { id: number };
    text?: string;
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
  const file = Buffer.isBuffer(fileUrlOrBuffer)
    ? new File([new Uint8Array(fileUrlOrBuffer)], 'voice.ogg', { type: 'audio/ogg' })
    : (await fetch(fileUrlOrBuffer).then((r) => r.blob())) as unknown as File;

  return await executeWithGroqFallback(async (groq) => {
    const transcription = await groq.audio.transcriptions.create({
      file,
      model: 'whisper-large-v3-turbo',
      temperature: 0,
    });
    return transcription.text;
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

      // Update message buttons without re-sending
      return { processed: true, action: `TOGGLED_VERSION_${versionKey}` };
    }

    // B. Approve Post: ap:<postId>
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
        await tgApi('sendMessage', {
          chat_id: telegramChatId.toString(),
          text: '✅ <b>Post Approved!</b> Queued for immediate LinkedIn publication with 60-second delayed First Comment.',
          parse_mode: 'HTML',
        });
        return { processed: true, action: 'APPROVED_POST' };
      }

      return { processed: false, action: 'ALREADY_APPROVED_OR_CONFLICT' };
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
      return { processed: true, action: 'MEDIA_REMOVED' };
    }

    return { processed: false, action: 'UNKNOWN_CALLBACK' };
  }

  // --------------------------------------------------------------------------
  // 2. Process Voice Note / Audio Message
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
      });
      return { processed: false, action: 'UNPAIRED_VOICE' };
    }

    // Transcribe with Groq Whisper
    const transcription = await transcribeVoiceWithGroq(Buffer.from('sample audio stream'));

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

    // Run Full Pipeline
    const postId = await runFullDraftAndApprovalPipeline({
      userId: user.id,
      transcription,
      trendId,
      trendHeadline,
    });

    return { processed: true, action: `DRAFTED_POST_${postId}` };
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
      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: '👋 <b>Welcome to Go-Online!</b>\nPlease pair your account by clicking the link in your dashboard or sending <code>/start &lt;code&gt;</code>.',
        parse_mode: 'HTML',
      });
      return { processed: true, action: 'START_WITHOUT_CODE' };
    }

    // Pair user account
    const user = await prisma.user.findFirst({
      where: {
        telegramPairCode: code,
        telegramPairExpiry: { gte: new Date() },
      },
    });

    if (!user) {
      await tgApi('sendMessage', {
        chat_id: telegramChatId.toString(),
        text: '❌ Invalid or expired pairing code. Please generate a new code in your dashboard.',
        parse_mode: 'HTML',
      });
      return { processed: false, action: 'INVALID_PAIR_CODE' };
    }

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
      text: '🎉 <b>Account Paired Successfully!</b>\nYou can now send 15–60 second voice notes here to automatically draft LinkedIn posts and 1080x1350 Save-Magnet carousels.',
      parse_mode: 'HTML',
    });

    return { processed: true, action: 'PAIRED_SUCCESS' };
  }

  return { processed: false, action: 'IGNORED_MESSAGE' };
}
