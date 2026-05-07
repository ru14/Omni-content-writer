const config = require('../config');
const { withRetry } = require('./retry');

const callGemini = async ({ prompt, responseSchemaHint }) => {
  if (!config.geminiApiKey) {
    return {
      rewritten: prompt.slice(0, 2000),
      summary: 'Gemini API key missing; returned deterministic local fallback',
      responseSchemaHint
    };
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${config.geminiModel}:generateContent?key=${config.geminiApiKey}`;

  return withRetry(async () => {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Gemini API failed (${response.status}): ${text}`);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    try {
      return JSON.parse(text);
    } catch {
      return { rewritten: text, summary: 'Model response not strict JSON', responseSchemaHint };
    }
  }, { attempts: config.maxRetryAttempts, baseDelayMs: 400 });
};

module.exports = { callGemini };
