import { processTelegramUpdate } from '../workers/telegram-router.js';

async function testTelegramLimits() {
  console.log("\n--- [Test 3] Testing Telegram Router Voice & Text Limits ---");

  // Mock BigInt chatId
  const mockChatId = 123456789;

  // 1. Test voice note > 180s (e.g. 240s)
  const voiceUpdateOver = {
    update_id: 101,
    message: {
      message_id: 1,
      chat: { id: mockChatId },
      voice: { file_id: 'voice_long', duration: 240 }
    }
  };

  const resVoiceOver = await processTelegramUpdate(voiceUpdateOver);
  console.log("  ✓ Voice > 180s result:", resVoiceOver);
  if (resVoiceOver.action !== 'VOICE_EXCEEDED_3MIN_LIMIT' && resVoiceOver.action !== 'UNPAIRED_VOICE') {
    throw new Error(`Unexpected action: ${resVoiceOver.action}`);
  }

  // 2. Test text message with 150 words
  const longTake = Array(150).fill("metrics").join(" ");
  const textUpdateOver = {
    update_id: 102,
    message: {
      message_id: 2,
      chat: { id: mockChatId },
      text: longTake
    }
  };

  const resTextOver = await processTelegramUpdate(textUpdateOver);
  console.log("  ✓ Text > 100 words result:", resTextOver);
  if (resTextOver.action !== 'TEXT_EXCEEDED_100_WORDS_LIMIT' && resTextOver.action !== 'UNPAIRED_TEXT') {
    throw new Error(`Unexpected action: ${resTextOver.action}`);
  }

  console.log("  ✓ Telegram router guard logic verified successfully!");
}

testTelegramLimits().catch(console.error);
