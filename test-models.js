const { GoogleGenAI } = require('@google/genai');
const fs = require('fs');
const env = fs.readFileSync('.env.local', 'utf8');
const match = env.match(/GEMINI_API_KEY="([^"]+)"/);
const apiKey = match ? match[1] : null;

async function testModel(modelName) {
  const ai = new GoogleGenAI({ apiKey });
  try {
    const result = await ai.models.generateContent({
      model: modelName,
      contents: 'Hello',
    });
    console.log(`SUCCESS (${modelName}):`, result.text);
  } catch (e) {
    console.log(`ERROR (${modelName}):`, e.status, e.message);
  }
}

async function run() {
  await testModel('gemini-flash-latest');
  await testModel('gemini-2.5-flash');
  await testModel('gemini-2.5-flash-lite');
}
run();
