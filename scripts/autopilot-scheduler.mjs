/**
 * VoiceSpread Background Autopilot Scheduler Daemon
 * Continuously polls the local Next.js server every 60 seconds to execute:
 * 1. Morning 7:00 AM Autopilot Thought Leadership Generation (Mode 2)
 * 2. Peak 9:00 - 10:00 AM Automated Publishing for Approved Posts
 */

const PING_INTERVAL_MS = 60 * 1000; // 60 seconds
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

async function tick() {
  const timestamp = new Date().toISOString();
  try {
    const res = await fetch(`${APP_URL}/api/cron/autopilot`, {
      method: 'GET',
      headers: { 'User-Agent': 'VoiceSpread-Local-Scheduler-Daemon/1.0' },
    });

    if (!res.ok) {
      console.warn(`[${timestamp}] Scheduler ping returned status ${res.status}`);
      return;
    }

    const data = await res.json();
    const summary = data?.summary;
    const triggered = summary?.generationsTriggered?.length || 0;
    const published = summary?.publishedPosts?.length || 0;

    if (triggered > 0 || published > 0) {
      console.log(`[${timestamp}] ⚡ ACTION: ${triggered} posts generated, ${published} posts published.`);
      if (triggered > 0) {
        console.log('   Generations:', summary.generationsTriggered);
      }
      if (published > 0) {
        console.log('   Publications:', summary.publishedPosts);
      }
    } else {
      process.stdout.write(`[${timestamp}] 🕒 Scheduler tick ok (checked ${summary?.usersChecked || 0} users, queue clear)\r`);
    }
  } catch (err) {
    console.warn(`[${timestamp}] ⚠️ Scheduler tick failed (server may still be starting): ${err.message}`);
  }
}

console.log('=====================================================');
console.log('🚀 VoiceSpread 24/7 Autopilot Scheduler Daemon Online');
console.log(`Target: ${APP_URL}/api/cron/autopilot`);
console.log(`Interval: Every ${PING_INTERVAL_MS / 1000}s`);
console.log('=====================================================');

// Initial tick after 3 seconds
setTimeout(tick, 3000);

// Recurring tick
setInterval(tick, PING_INTERVAL_MS);
