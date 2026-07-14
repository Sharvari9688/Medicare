require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

async function test() {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.LLM_API_KEY });
    const response = await ai.models.generateContent({
        model: 'gemini-1.5-flash',
        contents: 'test',
    });
    console.log('Success:', response.text);
  } catch (e) {
    console.error('API Error:', e.status, e.message);
  }
}
test();
