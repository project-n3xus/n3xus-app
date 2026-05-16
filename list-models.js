const { GoogleGenAI } = require('@google/genai');
const fs = require('fs');
const env = fs.readFileSync('.env.local', 'utf8');
const match = env.match(/GEMINI_API_KEY="([^"]+)"/);
const apiKey = match ? match[1] : null;

async function listModels() {
  const ai = new GoogleGenAI({ apiKey });
  try {
    const response = await ai.models.list();
    for await (const model of response) {
      console.log(model.name);
    }
  } catch (e) {
    console.error("Error listing models:", e.message);
  }
}
listModels();
