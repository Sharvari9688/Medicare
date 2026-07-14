require('dotenv').config();
const Groq = require('groq-sdk');

async function test() {
  try {
    const groq = new Groq({ apiKey: process.env.LLM_API_KEY });
    const chatCompletion = await groq.chat.completions.create({
        messages: [{ role: 'user', content: "Return a JSON object with 'status': 'ok'" }],
        model: 'llama-3.3-70b-versatile',
        response_format: { type: 'json_object' }
    });
    console.log('Success:', chatCompletion.choices[0]?.message?.content);
  } catch (e) {
    console.error('API Error:', e);
  }
}
test();
