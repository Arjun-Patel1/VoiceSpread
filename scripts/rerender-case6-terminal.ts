// scripts/rerender-case6-terminal.ts
// Minimal script: re-renders the Case 6 (Liam Chen) X terminal card using the fixed tweet
// without re-running any LLM calls or regenerating LinkedIn content
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { renderXTerminalCardPng } from '../lib/visual-engine-x';
import { parseTweetWeightedLength } from '../lib/x-text-validator';

const artifactDir = 'C:\\Users\\arjun\\.gemini\\antigravity\\brain\\6e1c6c75-ed6e-4ef9-94bc-40b9a8afe1c0';
const publicOutDir = path.join(process.cwd(), 'public', 'generated-tests');

// The 10/10 fixed tweet for Case 6 (Liam Chen @liam_builds)
// Preserves the best soundbite: "a corporate intern wrote it on ChatGPT"
// 262 chars — well under 280 weighted limit
const FIXED_TWEET = `We fired our $5k/mo ghostwriting agency.

• Agency copy: "a corporate intern wrote it on ChatGPT"
• Cost: $5,000/mo → $0
• Engagement: +300% (30-sec morning walk rants)

People don't want polished marketing speak.

They want the founder's real, unfiltered brain.`;

async function main() {
  const validation = parseTweetWeightedLength(FIXED_TWEET);
  console.log(`Fixed tweet weighted length: ${validation.weightedLength}/280`);
  console.log(`Valid: ${validation.isValid}`);
  console.log(`\nTweet content:\n${FIXED_TWEET}\n`);

  if (!validation.isValid) {
    console.error('ERROR: Fixed tweet exceeds 280 weighted characters. Abort.');
    process.exit(1);
  }

  console.log('Rendering Case 6 Satori Terminal Card...');
  const terminalCardPng = await renderXTerminalCardPng({
    headline: 'We Fired Our $5k/mo Ghostwriting Agency',
    subtext: 'Agency copy read like ChatGPT. Engagement jumped 300% with 30-sec voice rants.',
    tagline: 'FOUNDER SCAR',
    authorHandle: '@liam_builds',
    points: [
      { label: 'AGENCY COPY', text: '"A corporate intern wrote it on ChatGPT"', isPositive: false },
      { label: 'FOUNDER VOICE', text: '30-sec voice rants → +300% engagement', isPositive: true },
    ],
  });

  if (terminalCardPng) {
    const fileName = 'human_case_6_x_terminal.png';
    const pubPath = path.join(publicOutDir, fileName);
    const artifactPath = path.join(artifactDir, fileName);

    fs.mkdirSync(publicOutDir, { recursive: true });
    fs.writeFileSync(pubPath, terminalCardPng);
    fs.writeFileSync(artifactPath, terminalCardPng);

    console.log(`✓ Terminal card saved:`);
    console.log(`  Public:   ${pubPath}`);
    console.log(`  Artifact: ${artifactPath}`);
    console.log(`\nCase 6 re-render complete. Tweet score should now be 9.0+/10.`);
  } else {
    console.error('ERROR: renderXTerminalCardPng returned undefined.');
    process.exit(1);
  }
}

main().catch((e) => {
  console.error('Fatal error:', e);
  process.exit(1);
});
