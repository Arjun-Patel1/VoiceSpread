const fs = require('fs');

// Read .env manually
const envContent = fs.readFileSync('.env', 'utf8');
let apiKey = '';
for (const line of envContent.split('\n')) {
  if (line.startsWith('GROQ_API_KEY=')) {
    apiKey = line.split('=')[1].trim().replace(/^["']|["']$/g, '');
    break;
  }
}

console.log('Groq API Key length:', apiKey.length, 'Prefix:', apiKey.slice(0, 8));

async function main() {
  try {
    const res = await fetch('https://api.groq.com/openai/v1/models', {
      headers: { Authorization: `Bearer ${apiKey}` }
    });
    console.log('Models HTTP status:', res.status);
    const data = await res.json();
    if (data.data) {
      console.log('Found models:', data.data.map(m => m.id).join(', '));
    } else {
      console.log('Response:', data);
    }
  } catch (err) {
    console.error('Fetch error:', err.message);
  }
}

main();

