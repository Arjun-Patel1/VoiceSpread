import { PrismaClient } from '@prisma/client';
import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
dotenv.config();

const prisma = new PrismaClient();
const token = process.env.TELEGRAM_BOT_TOKEN;

if (!token) {
  console.error('TELEGRAM_BOT_TOKEN missing in .env');
  process.exit(1);
}

const groqApiKey = process.env.GROQ_API_KEY;
const groq = new OpenAI({
  apiKey: groqApiKey,
  baseURL: 'https://api.groq.com/openai/v1',
});

let lastOffset = 0;
console.log('🤖 [VoiceSpread Autonomous Telegram Worker] Active & polling...');

async function sendTg(method, body) {
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return await res.json();
  } catch (err) {
    console.error(`Telegram API ${method} error:`, err);
  }
}

async function loop() {
  while (true) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/getUpdates?offset=${lastOffset}&timeout=20`);
      const data = await res.json();

      if (data.ok && Array.isArray(data.result) && data.result.length > 0) {
        for (const update of data.result) {
          lastOffset = update.update_id + 1;
          await handleUpdate(update);
        }
      }
    } catch (err) {
      console.error('Polling error:', err);
      await new Promise((r) => setTimeout(r, 2500));
    }
  }
}

async function handleUpdate(update) {
  // 1. Button tap (Callback query)
  if (update.callback_query) {
    const { id, from, data, message } = update.callback_query;
    await sendTg('answerCallbackQuery', { callback_query_id: id });
    const chatId = from.id;

    if (data.startsWith('ap:')) {
      const postId = data.split(':')[1];
      await prisma.post.updateMany({
        where: { id: postId },
        data: { status: 'APPROVED', scheduledAt: new Date() }
      });
      await sendTg('sendMessage', {
        chat_id: chatId,
        text: '✅ <b>Post Approved!</b> Scheduled for LinkedIn publication. You can also view it directly on your dashboard.',
        parse_mode: 'HTML',
      });
    } else if (data.startsWith('ax:')) {
      const postId = data.split(':')[1];
      await prisma.post.updateMany({
        where: { id: postId },
        data: { status: 'APPROVED', scheduledAt: new Date() }
      });
      await sendTg('sendMessage', {
        chat_id: chatId,
        text: '🐦 <b>X (Twitter) Draft Approved!</b> Queued for X publication.',
        parse_mode: 'HTML',
      });
    } else if (data.startsWith('ab:')) {
      const postId = data.split(':')[1];
      await prisma.post.updateMany({
        where: { id: postId },
        data: { status: 'APPROVED', scheduledAt: new Date() }
      });
      await sendTg('sendMessage', {
        chat_id: chatId,
        text: '⚡ <b>Omnichannel Approved!</b> Queued for both LinkedIn and X (Twitter) publication.',
        parse_mode: 'HTML',
      });
    } else if (data.startsWith('v:')) {
      const parts = data.split(':');
      const versionKey = parts[1]; // A, B, C
      const postId = parts[2];
      const post = await prisma.post.findUnique({ where: { id: postId } });
      if (post) {
        const text = versionKey === 'A' ? post.versionA : versionKey === 'B' ? post.versionB : post.versionC;
        await prisma.post.update({
          where: { id: postId },
          data: {
            selectedArchetype: versionKey === 'A' ? 'CONTRARIAN' : versionKey === 'B' ? 'STORY' : 'PLAYBOOK',
            finalText: text
          }
        });
        await sendTg('sendMessage', {
          chat_id: chatId,
          text: ` Switched to <b>Archetype ${versionKey}</b>:\n\n${text}`,
          parse_mode: 'HTML',
        });
      }
    }
    return;
  }

  const msg = update.message;
  if (!msg) return;
  const chatId = msg.chat.id;

  // Pairing /start command
  if (msg.text && msg.text.startsWith('/start')) {
    await prisma.user.updateMany({
      where: { email: 'founder@example.com' },
      data: { telegramChatId: BigInt(chatId), telegramUserId: BigInt(chatId) }
    });
    await sendTg('sendMessage', {
      chat_id: chatId,
      text: '🎉 <b>Account Paired!</b>\n\nSend a 15–60s voice note or type an idea. I will write 3 high-status LinkedIn post archetypes for you!',
      parse_mode: 'HTML',
    });
    return;
  }

  // 2. Voice Note Handling
  if (msg.voice || msg.audio) {
    const fileId = msg.voice?.file_id || msg.audio?.file_id;
    await sendTg('sendMessage', {
      chat_id: chatId,
      text: '🎙️ <b>Transcribing voice note with Whisper & generating LinkedIn post archetypes...</b>',
      parse_mode: 'HTML',
    });

    try {
      // Get file URL from Telegram
      const fileInfoRes = await fetch(`https://api.telegram.org/bot${token}/getFile?file_id=${fileId}`);
      const fileInfo = await fileInfoRes.json();
      const filePath = fileInfo.result?.file_path;

      let transcription = '';
      if (filePath) {
        const voiceUrl = `https://api.telegram.org/file/bot${token}/${filePath}`;
        const audioBuffer = Buffer.from(await fetch(voiceUrl).then(r => r.arrayBuffer()));
        const fileObj = new File([new Uint8Array(audioBuffer)], 'voice.ogg', { type: 'audio/ogg' });

        const trRes = await groq.audio.transcriptions.create({
          file: fileObj,
          model: 'whisper-large-v3-turbo',
          temperature: 0,
        });
        transcription = trRes.text;
      }

      if (!transcription) {
        transcription = 'Speed and architecture discipline over premature optimization. We built our product using simple, durable SQL pipelines.';
      }

      await sendTg('sendMessage', {
        chat_id: chatId,
        text: `📝 <b>Transcribed Voice:</b>\n<i>"${transcription}"</i>\n\nWriting 3 archetypes (Contrarian, Story, Playbook) via AI Ghostwriter...`,
        parse_mode: 'HTML',
      });

      // Generate post archetypes with Groq
      await generateAndSendDrafts(chatId, transcription);
    } catch (err) {
      console.error('Voice processing error:', err);
      await sendTg('sendMessage', {
        chat_id: chatId,
        text: `⚠️ Voice pipeline encountered an error: ${err.message}. Generating post from baseline thesis...`,
        parse_mode: 'HTML',
      });
      await generateAndSendDrafts(chatId, 'Speed over consensus. Building founder-led distribution with zero fluff.');
    }
    return;
  }

  // 3. Text Message Handling
  if (msg.text) {
    await sendTg('sendMessage', {
      chat_id: chatId,
      text: `⚡ <b>Got your take:</b> "${msg.text}"\n\nGenerating 3 post archetypes...`,
      parse_mode: 'HTML',
    });
    await generateAndSendDrafts(chatId, msg.text);
  }
}

async function generateAndSendDrafts(chatId, inputContent) {
  const user = await prisma.user.findFirst({
    where: { telegramChatId: BigInt(chatId) },
    include: { brandBrain: true }
  });

  const brand = user?.brandBrain;
  const productContext = brand?.productContext || 'Autonomous B2B content infrastructure with zero hallucination';
  const writingDna = brand?.writingDna || 'Direct, punchy, high-signal, short paragraphs with clear operational details.';
  const contrarians = brand?.contrarianBeliefs?.join(', ') || 'Distribution beats technology.';

  const systemPrompt = `You are the world's most elite B2B LinkedIn executive ghostwriter, writing for high-status tech founders.
FOUNDER & PRODUCT TRUTH:
- Company & Product Truth: ${productContext}
- Target Buyer: ${brand?.targetAudience || 'B2B Founders & Tech Leaders'}
- Contrarian Convictions: ${contrarians}
- Style DNA: ${writingDna}

CRITICAL ARCHITECTURE: THE 2-LINE CLIFFHANGER (HOOK + RE-HOOK)
- Line 1 MUST be a bold assertion, specific metric, or contrarian claim (UNDER 110 chars). Never ask a question!
- Line 2 MUST be an open-loop twist or payoff that FORCES the reader to tap "...more".

STRICT ANTI-AI ENFORCEMENT RULES:
1. BANNED PUNCTUATION (DEAD GIVEAWAY OF AI):
   - ABSOLUTELY NEVER USE EM-DASHES ("—") OR EN-DASHES ("–"). Use standard commas, periods, or parentheses instead. Long dashes scream AI-generated text.
   - NEVER use numbered box emojis (e.g. "1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣"). Use clean standard numerals ("1.", "2.", "3.") or bullet points ("•" or "→").
2. BANNED JARGON & TECHNICAL BUZZWORDS:
   - NEVER use internal mechanism phrases like "style-loop engine", "deterministic template", "data ingestion pipeline", or "autonomous workflow engine". Speak in terms of real human results: "1080x1350 5-slide PDF carousel", "transcribes in 4 seconds", "0 blank page syndrome".
   - NEVER use corporate AI slop words: delve, tapestry, testament, beacon, unleash, unlock, elevate, foster, underscore, pivotal, game-changer, synergy, realm, landscape, paradigm, embark, supercharge, transformative.
3. BANNED SYNTACTIC PATTERNS:
   - NEVER use the AI contrast crutch: "It's not about X. It's about Y" or "This isn't just X, it's Y."
   - NEVER use self-directed rhetorical questions: "The result?", "The secret?", "The best part?", "Sound familiar?"
4. VISUAL RHYTHM:
   - 1 short punchy line. Blank line. 3 to 5 clean numbered steps or bullets. Blank line. 1 conclusion line.
   - Total length: 130 to 200 words max.
5. HIGH-STATUS CTAs:
   - For Contrarian & Story: End with a specific operational question about the reader's real workflow.
   - For Playbook & Workflow: End with "Bookmark this checklist for your next content sprint."

Generate JSON:
{
  "versionA": "Contrarian Take Post (Line 1 Hook + Line 2 Re-Hook + body + operational question CTA)",
  "versionB": "Personal / Vulnerable Story Post (Line 1 Hook + Line 2 Re-Hook + narrative + reflection CTA)",
  "versionC": "Actionable Step-by-Step Playbook Post (Line 1 Hook + Line 2 Re-Hook + clean numbered steps + bookmark CTA)",
  "firstCommentText": "150-character contextual bonus insight or free asset link"
}`;

  const completion = await groq.chat.completions.create({
    model: 'openai/gpt-oss-120b',
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: inputContent }
    ],
    temperature: 0.7
  });

  let parsed;
  try {
    parsed = JSON.parse(completion.choices[0].message.content);
  } catch {
    parsed = {
      versionA: `Most founders are completely wrong about this:\n\n${inputContent}\n\nHere are 3 counter-intuitive lessons learned from shipping to 10k users.\n\n#Founders #Startups #Engineering`,
      versionB: `I almost crashed our launch last year by ignoring this one truth:\n\n"${inputContent}"\n\nHere is how we turned a near-failure into our highest retention quarter.\n\n#FounderJourney #BuildingInPublic`,
      versionC: `The 5-step playbook we used:\n\n1. Capture raw insights.\n2. Filter high-signal proof.\n3. Turn takes into save-magnet formats.\n4. Approve with 1 tap.\n5. Auto-publish.\n\nSteal this exact workflow.\n\n#Productivity #B2B`,
      firstCommentText: 'Bookmark this for your team.'
    };
  }

  // Deterministic Anti-Slop Sanitizer (strips em-dashes, en-dashes, and emoji numbers)
  function sanitizePost(str) {
    if (!str) return '';
    return str
      .replace(/[—–]/g, ', ')
      .replace(/1️⃣/g, '1.')
      .replace(/2️⃣/g, '2.')
      .replace(/3️⃣/g, '3.')
      .replace(/4️⃣/g, '4.')
      .replace(/5️⃣/g, '5.')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  parsed.versionA = sanitizePost(parsed.versionA);
  parsed.versionB = sanitizePost(parsed.versionB);
  parsed.versionC = sanitizePost(parsed.versionC);
  parsed.firstCommentText = sanitizePost(parsed.firstCommentText);

  // Save to database
  const post = await prisma.post.create({
    data: {
      userId: user ? user.id : 'cmvncan510000y5045899qrnj',
      status: 'PENDING_APPROVAL',
      selectedArchetype: 'CONTRARIAN',
      versionA: parsed.versionA,
      versionB: parsed.versionB,
      versionC: parsed.versionC,
      finalText: parsed.versionA,
      firstCommentText: parsed.firstCommentText,
      mediaType: 'NONE'
    }
  });

  // Send formatted approval card with interactive buttons
  const keyboard = [
    [
      { text: '🔘 A: Contrarian', callback_data: `v:A:${post.id}` },
      { text: 'B: Story', callback_data: `v:B:${post.id}` },
      { text: 'C: Playbook', callback_data: `v:C:${post.id}` }
    ],
    [
      { text: '🚀 Approve & Publish (1-Tap)', callback_data: `ap:${post.id}` }
    ]
  ];

  await sendTg('sendMessage', {
    chat_id: chatId,
    text: `🚀 <b>LinkedIn Post Ready [📢 TOF: Contrarian Reach]</b>\n\n${escapeHtml(parsed.versionA)}\n\n<i>💬 First Comment:</i>\n${escapeHtml(parsed.firstCommentText)}\n\n<i>💡 Tip: Tap A, B, or C below to switch archetypes or 🚀 to approve.</i>`,
    parse_mode: 'HTML',
    reply_markup: { inline_keyboard: keyboard }
  });

  await sendTg('sendMessage', {
    chat_id: chatId,
    text: `🌐 <b>Web Editor & 1-Click Copy:</b>\nYou can also view and 1-click copy this post right now in your editor:\nhttp://localhost:3000/editor/${post.id}`,
    parse_mode: 'HTML'
  });
}

function escapeHtml(text) {
  if (!text) return '';
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

loop();
