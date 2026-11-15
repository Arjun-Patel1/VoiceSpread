import 'dotenv/config';
import { evaluatePostQualityAndSafety } from '../lib/agents/critic';
import { evaluateXTweet } from '../lib/agents/x-critic';

const transcript = "Look... we paid a B2B ghostwriting agency $5,000 a month for 2 quarters. Everything they drafted sounded like an intern running generic ChatGPT prompts—zero actual product scars, zero understanding of our git diffs. We fired them last month. Now I just dictate 45-second raw voice rants on my morning walk. Inbound founder engagement jumped 300% in 30 days. People don't want polished marketing speak. They want the founder's real, unfiltered brain.";

const candidateLiPost = `We fired our $5,000/mo ghostwriter.

Their copywriters couldn't parse a git diff if their lives depended on it:

We burned five grand every month across two quarters paying a top agency. Every draft sounded like an intern running generic ChatGPT prompts—zero actual product scars, zero understanding of our git diffs.

Polishing corporate consensus over hard engineering truth destroys technical authority before you ever hit scale.

• Terminated our $5,000/month agency retainer
• Dictated 45-second raw voice notes on morning walks
• Inbound founder engagement surged 300% in 30 days

Technical buyers do not want sanitized marketing speak. They want the founder's real, unfiltered brain.

Are you burning runway on agency marketing polish, or weaponizing your raw engineering reality?

#FounderLedGrowth #EngineeringLeadership`;

const candidateXTweet = `We fired our $5,000/mo ghostwriter.

• Agency Retainer: $5,000/mo → $0
• Voice Capture: 45s raw memos
• Inbound Founder Lift: +300% in 30 days

People don't buy corporate marketing slop. They buy the founder's unfiltered brain.`;

async function test() {
  console.log('Testing LinkedIn post evaluation...');
  const liRes = await evaluatePostQualityAndSafety({
    content: candidateLiPost,
    topic: 'Fire your $5,000/mo ghostwriting agency.',
    sourceTranscription: transcript,
  });
  console.log('LinkedIn Total Score:', liRes.totalScore, '/10');
  console.log('LinkedIn Breakdown:', liRes.breakdown);
  console.log('LinkedIn Feedback:', liRes.feedback);

  console.log('\nTesting 𝕏 tweet evaluation...');
  const xRes = await evaluateXTweet({
    tweetText: candidateXTweet,
    topic: 'Fire your $5,000/mo ghostwriting agency.',
    sourceTranscription: transcript,
  });
  console.log('𝕏 Total Score:', xRes.totalScore, '/10');
  console.log('𝕏 Breakdown:', xRes.breakdown);
  console.log('𝕏 Feedback:', xRes.feedback);
}

test().catch(console.error);
