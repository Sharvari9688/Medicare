require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');
console.log('Exports:', Object.keys(require('@google/genai')));
try {
  const ai = new GoogleGenAI({ apiKey: process.env.LLM_API_KEY });
  console.log('Instance created');
} catch (e) {
  console.error('Error:', e);
}
