import { scrapeHackerNews, scrapeReddit } from '../lib/agents/researcher';

async function main() {
  console.log('Testing scrapeHackerNews...');
  const t0 = Date.now();
  const hn = await scrapeHackerNews().catch(err => {
    console.error('HN error:', err.message);
    return [];
  });
  console.log(`Fetched ${hn.length} HN items in ${Date.now() - t0}ms`);
  hn.slice(0, 3).forEach((h, i) => console.log(`  ${i+1}. ${h.headline}`));

  console.log('\nTesting scrapeReddit(startups)...');
  const t1 = Date.now();
  const reddit = await scrapeReddit('startups').catch(err => {
    console.error('Reddit error:', err.message);
    return [];
  });
  console.log(`Fetched ${reddit.length} Reddit items in ${Date.now() - t1}ms`);
  reddit.slice(0, 3).forEach((r, i) => console.log(`  ${i+1}. ${r.headline}`));
}

main().catch(console.error);

