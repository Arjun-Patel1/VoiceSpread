"""
Generate realistic founder voice memos for VoiceSpread automated test suite.
Uses gTTS (or fallback SAPI) to produce clean .mp3 test files.
"""

import os
import sys

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

from gtts import gTTS

TEST_AUDIO_DIR = os.path.join(os.path.dirname(__file__), "..", "test_audio")
os.makedirs(TEST_AUDIO_DIR, exist_ok=True)

VOICE_TESTS = [
    {
        "id": "VOICE_01_AI_ARCHITECTURE",
        "category": "AI_ARCHITECTURE",
        "script": (
            "Everyone building an AI wrapper immediately provisions Redis, Pinecone, "
            "and five microservices before they even have ten paying customers. "
            "We built our entire background queue and state engine purely inside Supabase Postgres using pg-boss. "
            "It cut our infrastructure complexity to zero, solved distributed locking natively, "
            "and gave us ninety-eight percent margins. You don't need a distributed cluster to handle background agent tasks. "
            "You just need to stop over-engineering day one."
        ),
    },
    {
        "id": "VOICE_02_GTM_OUTBOUND",
        "category": "GTM_OUTBOUND",
        "script": (
            "Every sales tech founder is bragging about using AI agents to send ten thousand cold emails a day. "
            "The reality? Deliverability is cratering, and open rates dropped below five percent this quarter. "
            "We stopped automated sequence blasting completely. We now send eight custom sixty-second audio teardowns "
            "a day to tier-one accounts. Our booking rate jumped from zero percent to twenty-six percent. "
            "Volume is cheap; intentional relevance is the only thing that converts."
        ),
    },
    {
        "id": "VOICE_03_SAAS_PRICING",
        "category": "SAAS_PRICING",
        "script": (
            "The classic fourteen-day free trial is financial suicide for an AI startup in 2026. "
            "Free-tier abusers and tire-kickers will rack up hundreds of dollars in API bills without ever converting. "
            "We killed our free trial and introduced a mandatory forty-nine dollar paid onboarding audit. "
            "Signups dropped sixty percent, but our paid conversion rate jumped to seventy-eight percent, "
            "and we reached day-one profitability."
        ),
    },
]

def generate_all():
    print(f"🎙️ Generating {len(VOICE_TESTS)} founder voice memo files into {TEST_AUDIO_DIR}...")
    for item in VOICE_TESTS:
        out_path = os.path.join(TEST_AUDIO_DIR, f"{item['id']}.mp3")
        print(f"Generating: {item['id']}...")
        tts = gTTS(text=item["script"], lang="en", tld="com")
        tts.save(out_path)
        size = os.path.getsize(out_path)
        print(f"  ✓ Saved {out_path} ({size:,} bytes)")
    print("✨ All voice memos generated successfully.")

if __name__ == "__main__":
    generate_all()
