import requests
import base64
import wave
import os

key = 'AQ.Ab8RN6IiYC1jWtJPQ9dcFecC7kOmzL9daF9J9r5g0f6Fv20jPA'
url = f'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key={key}'

tracks = [
    {
        'name': 'supabase',
        'voice': 'Puck',
        'prompt': "You are a technical startup founder recording a natural 20-second voice memo on Telegram while walking. Speak with authentic human inflection, conversational pauses, and conviction: 'Umm... so when we first chose Postgres, literally everyone told us: you have to build on serverless NoSQL. But honestly? ACID compliance built our entire enterprise moat. Sticking to standard open-source SQL gave us zero vendor lock-in, row-level security at the kernel, and realtime streaming directly from the WAL log. That one decision saved our company.'"
    },
    {
        'name': 'resend',
        'voice': 'Fenrir',
        'prompt': "You are an authentic devtools founder recording a 20-second voice note on Telegram. Speak conversationally with genuine human emotion, natural pauses, and enthusiasm: 'Hey, so... transactional emails have been completely broken for over a decade. Legacy SMTP providers force developers to drag and drop broken HTML tables with 12-second latency. We unbundled the whole stack into pure React and TypeScript. You get sub-500 millisecond delivery through dedicated IP pools and zero-millisecond hot reload. Developer experience is the whole product.'"
    },
    {
        'name': 'voicespread',
        'voice': 'Puck',
        'prompt': "You are a relatable tech founder talking candidly into a voice memo on Telegram. Speak with real emotion, storytelling cadence, and pauses: 'I used to spend four hours every single Sunday staring at a blank screen trying to write LinkedIn posts. I'd write three paragraphs, hate them, delete everything, and post nothing. Then we made one simple operational change: I stopped typing and started recording. While walking between meetings, I opened Telegram and ranted for 45 seconds about an engineering tradeoff. Our impressions quadrupled in 60 days. Founders don't lack ideas... we just don't have time to fight blank screens.'"
    },
    {
        'name': 'proof-infra-cto',
        'voice': 'Charon',
        'prompt': "You are a seasoned infrastructure CTO speaking into a voice note after an intense engineering war-room. Speak in a deep, grounded, authentic conversational tone: 'Umm... so we basically killed our entire Kafka queue yesterday. Latency was spiking at twelve thousand requests a second, and our on-call engineers were burning out. We ripped it out, switched back to Redis streams, and cut our p99 latency by 64% overnight. Keep your infrastructure simple until you physically can't anymore.'"
    },
    {
        'name': 'proof-devtools-founder',
        'voice': 'Fenrir',
        'prompt': "You are a passionate developer-tools founder talking honestly into Telegram. Speak with real human conversational rhythm and honest conviction: 'Everyone tells you: hey, you hit one million ARR, you have to hire outbound SDRs. Honestly? Doing that almost bankrupted our runway. Our buyers are staff engineers who despise sales pitches. The moment we focused on raw technical content and developer experience, our inbound pipeline exploded.'"
    },
    {
        'name': 'proof-security-ceo',
        'voice': 'Charon',
        'prompt': "You are an enterprise SaaS CEO speaking right after a major customer call. Speak in an authentic executive tone with natural human pauses: 'I just got off a 45-minute procurement call with a Fortune 500 CISO. Look, enterprise security leaders do not buy generative UI bells and whistles. They buy blast-radius containment, SOC 2 compliance, and immutable audit logs. Nail the security checklist, and the enterprise deals close themselves.'"
    }
]

os.makedirs('Go-Online/public/audio', exist_ok=True)

for t in tracks:
    print(f"Generating {t['name']} using Google Gemini TTS ({t['voice']})...")
    payload = {
        'contents': [{'parts': [{'text': t['prompt']}]}],
        'generationConfig': {
            'responseModalities': ['AUDIO'],
            'speechConfig': {
                'voiceConfig': {
                    'prebuiltVoiceConfig': {
                        'voiceName': t['voice']
                    }
                }
            }
        }
    }
    
    res = requests.post(url, json=payload)
    if res.status_code == 200:
        data = res.json()
        part = data['candidates'][0]['content']['parts'][0]
        pcm = base64.b64decode(part['inlineData']['data'])
        
        # Save as standard 24kHz 16-bit Mono WAV
        wav_path = f"Go-Online/public/audio/{t['name']}.wav"
        with wave.open(wav_path, 'wb') as wav_file:
            wav_file.setnchannels(1)
            wav_file.setsampwidth(2)
            wav_file.setframerate(24000)
            wav_file.writeframes(pcm)
        print(f"✓ Saved {wav_path} ({os.path.getsize(wav_path)} bytes)")
    else:
        print(f"❌ Error generating {t['name']}: {res.status_code} {res.text[:200]}")

print("ALL GOOGLE GEMINI NEURAL AUDIO TRACKS CREATED!")

