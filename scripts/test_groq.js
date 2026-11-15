const Groq = require('groq-sdk');
require('dotenv').config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function check() {
  console.log('Testing Groq models...');
  try {
    const comp = await groq.chat.completions.create({
      model: 'openai/gpt-oss-120b',
      messages: [{ role: 'user', content: 'Say hello in JSON: {"message": "hello"}' }],
      temperature: 0.2,
      max_tokens: 100,
    });
    console.log('gpt-oss-120b success:', comp.choices[0].message.content);
  } catch (err) {
    console.error('gpt-oss-120b failed:', err.message);
  }

  try {
    const comp2 = await groq.chat.completions.create({
      model: 'openai/gpt-oss-20b',
      messages: [{ role: 'user', content: 'Say hello in JSON: {"message": "hello"}' }],
      temperature: 0.2,
      max_tokens: 100,
    });
    console.log('gpt-oss-20b success:', comp2.choices[0].message.content);
  } catch (err) {
    console.error('gpt-oss-20b failed:', err.message);
  }
}

check();

