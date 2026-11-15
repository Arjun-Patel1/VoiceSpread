import dotenv from 'dotenv';
dotenv.config();
import { pollTelegramUpdates } from '../lib/telegram-poller';

console.log('[Telegram Poller Service] Initializing daemon listener for @VoiceSpread_bot...');
pollTelegramUpdates().catch((err) => {
  console.error('[Telegram Poller Service] Fatal error:', err);
});

