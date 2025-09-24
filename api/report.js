const { Pool } = require('pg');

// Database connection
let pool;
try {
  pool = new Pool({
    connectionString: process.env.VERCEL_DATABASE_URL,
    ssl: process.env.VERCEL_DATABASE_URL?.includes('neon.tech') ? {
      rejectUnauthorized: false,
      require: true
    } : false,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });
} catch (error) {
  console.error('Database pool creation failed:', error);
}

export default async function handler(req, res) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).json({});
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');

    if (!pool) {
      return res.status(500).json({ error: 'Database pool not initialized' });
    }

    // Simple PDF report functionality - would normally use a PDF library
    // For now, return a simple text-based report
    const client = await pool.connect();
    try {
      const result = await client.query('SELECT * FROM episodes ORDER BY timestamp DESC');
      const episodes = result.rows;

      let reportText = 'VERTIGO EPISODES MEDICAL REPORT\n';
      reportText += '================================\n\n';
      reportText += `Generated: ${new Date().toISOString()}\n`;
      reportText += `Total Episodes: ${episodes.length}\n\n`;

      episodes.forEach((episode, index) => {
        reportText += `Episode ${index + 1}:\n`;
        reportText += `Date: ${new Date(episode.timestamp).toLocaleString()}\n`;
        reportText += `Severity: ${episode.severity}/5\n`;
        if (episode.duration_minutes) reportText += `Duration: ${episode.duration_minutes} minutes\n`;
        if (episode.symptoms) reportText += `Symptoms: ${episode.symptoms}\n`;
        if (episode.triggers) reportText += `Triggers: ${episode.triggers}\n`;
        if (episode.notes) reportText += `Notes: ${episode.notes}\n`;
        reportText += '\n';
      });

      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('Content-Disposition', 'attachment; filename="vertigo-medical-report.txt"');
      res.setHeader('Cache-Control', 'no-cache');

      return res.status(200).send(reportText);
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Report API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}