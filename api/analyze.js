export default async function handler(req, res) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).json({});
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');

    const data = req.body;
    const openaiApiKey = process.env.OPENAI_API_KEY;

    if (!openaiApiKey) {
      // Fallback to simple analysis if no API key
      const analysis = `Analysis for episode: Severity ${data.severity}/5. Triggers: ${data.triggers || 'None specified'}. Symptoms: ${data.symptoms || 'None specified'}.`;
      return res.status(200).json({ analysis });
    }

    try {
      // Call OpenAI API for intelligent analysis
      const prompt = `As a medical AI assistant, analyze this vertigo episode data and provide insights:

      Severity: ${data.severity}/5
      Symptoms: ${data.symptoms || 'Not specified'}
      Triggers: ${data.triggers || 'Not specified'}

      Please provide:
      1. Possible causes or patterns
      2. Recommendations for management
      3. When to seek medical attention

      Keep response concise and informative.`;

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openaiApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 300,
          temperature: 0.7,
        }),
      });

      if (response.ok) {
        const aiResponse = await response.json();
        const analysis = aiResponse.choices[0].message.content;

        return res.status(200).json({
          analysis,
          ai_powered: true,
          recommendations: analysis.split('\n').filter(line =>
            line.includes('recommend') || line.includes('suggest') || line.includes('consider')
          )
        });
      } else {
        throw new Error(`OpenAI API error: ${response.status}`);
      }

    } catch (error) {
      console.error('AI Analysis error:', error);
      // Fallback to simple analysis on API failure
      const analysis = `Analysis for episode: Severity ${data.severity}/5. Triggers: ${data.triggers || 'None specified'}. Symptoms: ${data.symptoms || 'None specified'}.`;
      return res.status(200).json({
        analysis: analysis + " (AI analysis temporarily unavailable)",
        ai_powered: false
      });
    }
  } catch (error) {
    console.error('Analyze API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}