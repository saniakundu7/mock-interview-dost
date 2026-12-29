export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const apiKey = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';

  if (!apiKey) {
    return res.status(500).json({ error: 'Server is missing GROQ_API_KEY.' });
  }

  let body;
  try {
    body = req.body || {};
  } catch (err) {
    return res.status(400).json({ error: 'Invalid request body.' });
  }

  const { messages } = body;

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages array is required.' });
  }

  async function callGroq() {
    const groqResponse = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.6,
          max_completion_tokens: 1500,
          reasoning_effort: 'low',
          include_reasoning: false,
        }),
      }
    );

    const data = await groqResponse.json();

    if (!groqResponse.ok) {
      throw new Error(data.error && data.error.message ? data.error.message : 'Groq API error.');
    }

    const choice = data.choices && data.choices[0] ? data.choices[0] : {};
    const message = choice.message || {};
    return (message.content || '').trim();
  }

  let reply = '';
  let lastError;

  try {
    reply = await callGroq();
    if (!reply) {
      lastError = new Error('Empty reply from model.');
      reply = await callGroq();
    }
  } catch (err) {
    lastError = err;
    reply = '';
  }

  if (!reply) {
    return res.status(200).json({ reply: "Dost didn't answer that time. Please try again." });
  }

  return res.status(200).json({ reply });
}
