const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function testGemini() {
  const apiKey = process.env.GOOGLE_API_KEY;
  const modelName = process.env.AI_SELECTOR_MODEL || 'gemini-2.0-flash';
  if (!apiKey) {
    console.error('GOOGLE_API_KEY is not set');
    return;
  }

  console.log(`Testing Google Gemini with model: ${modelName}`);
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: modelName });

  try {
    const result = await model.generateContent('Hello, are you there? Reply with "Yes" if you are.');
    console.log('Response:', result.response.text());
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testGemini();
