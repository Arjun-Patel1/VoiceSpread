import { NextRequest, NextResponse } from 'next/server';
import { transcribeVoiceWithGroq } from '@/workers/telegram-router';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const audioFile = (formData.get('audio') || formData.get('file')) as File | null;

    if (!audioFile) {
      return NextResponse.json({ error: 'No audio file provided' }, { status: 400 });
    }

    // Guard: Max 10MB audio file size (corresponds to > 5 mins at 128kbps, well past 3 mins limit)
    if (audioFile.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'Audio file too large. Voice notes are capped at 3 minutes (~5MB).' },
        { status: 400 }
      );
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const startTime = Date.now();
    let transcription = await transcribeVoiceWithGroq(buffer);

    // Guard: Post-transcription cap at 450 words (3 minutes of normal speech)
    const words = transcription.split(/\s+/).filter(Boolean);
    if (words.length > 450) {
      transcription = words.slice(0, 450).join(' ') + '...';
    }

    const durationMs = Date.now() - startTime;

    return NextResponse.json({
      success: true,
      transcription,
      durationMs,
      modelUsed: 'whisper-large-v3-turbo (Groq)',
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('Test Lab Voice Transcribe Error:', err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
