import { scrapeHackerNews } from '../lib/agents/researcher';

async function testSignals() {
  const res = await fetch('https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=20');
  const data = await res.json();
  console.log(`Fetched ${data.hits.length} live HN front page stories:`);
  data.hits.slice(0, 8).forEach((h: any, i: number) => {
    console.log(`[${i+1}] ${h.title} (Points: ${h.points})`);
  });
}

testSignals().catch(console.error);

