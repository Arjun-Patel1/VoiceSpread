import asyncio
import edge_tts
import os

tracks = [
    {
        'file': 'Go-Online/public/audio/supabase.mp3',
        'voice': 'en-US-ChristopherNeural',
        'rate': '+1%',
        'pitch': '-1Hz',
        'text': "Umm... so when we first chose Postgres, literally everyone told us: 'You're crazy, you have to build on serverless NoSQL.' But honestly? Battle-tested ACID compliance is what built our entire enterprise moat. Closed-source platforms trap your schemas, and the second you scale past seed stage, they hike tier pricing overnight. Sticking to open standard SQL gave us zero vendor lock-in, row-level security right at the database kernel, and realtime streaming directly from the WAL log. That one contrarian bet saved our company."
    },
    {
        'file': 'Go-Online/public/audio/resend.mp3',
        'voice': 'en-US-GuyNeural',
        'rate': '+2%',
        'pitch': '+0Hz',
        'text': "Hey, so... transactional emails have been completely broken for over a decade. Legacy SMTP providers force engineering teams to drag and drop broken HTML tables that clip in Outlook, with 12-second API latency. We unbundled the entire email stack into pure React and TypeScript. You get sub-500 millisecond delivery through dedicated IP pools, zero-millisecond hot reload in your browser, and version control in Git. Developer experience isn't just a marketing trick... it's the entire product."
    },
    {
        'file': 'Go-Online/public/audio/voicespread.mp3',
        'voice': 'en-US-EricNeural',
        'rate': '+1%',
        'pitch': '+0Hz',
        'text': "I used to spend four hours every single Sunday staring at a blank screen, trying to write LinkedIn posts. I'd write three paragraphs, hate them, delete everything, and post nothing. Then we made one simple operational change: I stopped typing and started recording. While walking between meetings, I opened Telegram, held the voice button, and ranted for 45 seconds about an engineering tradeoff we made that morning. 30 seconds later, our impressions quadrupled. Founders don't lack ideas... we just don't have time to fight blank screens."
    },
    {
        'file': 'Go-Online/public/audio/proof-infra-cto.mp3',
        'voice': 'en-US-BrianNeural',
        'rate': '+0%',
        'pitch': '-1Hz',
        'text': "Umm... so we basically killed our entire Kafka queue yesterday. Latency was spiking at twelve thousand requests a second, and our on-call engineers were burning out. We ripped it out, switched back to Redis streams, and cut our p99 latency by 64 percent overnight. Keep your infrastructure simple until you physically can't anymore."
    },
    {
        'file': 'Go-Online/public/audio/proof-devtools-founder.mp3',
        'voice': 'en-US-GuyNeural',
        'rate': '+2%',
        'pitch': '+0Hz',
        'text': "Everyone tells you: 'Hey, you hit one million ARR, you have to hire outbound SDRs.' Honestly? Doing that almost bankrupted our runway. Our buyers are staff engineers who despise sales pitches. The moment we focused on raw technical content and developer experience, inbound pipeline exploded."
    },
    {
        'file': 'Go-Online/public/audio/proof-security-ceo.mp3',
        'voice': 'en-US-ChristopherNeural',
        'rate': '+0%',
        'pitch': '-1Hz',
        'text': "I just got off a 45-minute procurement call with a Fortune 500 CISO. Look, enterprise security leaders do not buy generative UI bells and whistles. They buy blast-radius containment, SOC 2 compliance, and immutable audit logs. Nail the security checklist, and the deals close themselves."
    }
]

async def generate_all():
    os.makedirs('Go-Online/public/audio', exist_ok=True)
    for t in tracks:
        print(f"Synthesizing {t['file']} with {t['voice']}...")
        comm = edge_tts.Communicate(t['text'], t['voice'], rate=t['rate'], pitch=t['pitch'])
        await comm.save(t['file'])
        print(f"✓ Generated {t['file']} ({os.path.getsize(t['file'])} bytes)")

asyncio.run(generate_all())
print('ALL EMOTIONAL NEURAL VOICES GENERATED SUCCESSFULLY!')

