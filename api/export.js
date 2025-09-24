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

    const client = await pool.connect();
    try {
      const result = await client.query('SELECT * FROM episodes ORDER BY timestamp DESC');
      const episodes = result.rows;

      // Convert to CSV format
      const headers = ['ID', 'Timestamp', 'Duration (min)', 'Severity', 'Triggers', 'Symptoms', 'Location', 'Activities Before', 'Medications', 'Notes'];
      let csvContent = headers.join(',') + '\n';

      episodes.forEach(episode => {
        const row = [
          episode.id,
          new Date(episode.timestamp).toISOString(),
          episode.duration_minutes || '',
          episode.severity,
          (episode.triggers || '').replace(/,/g, ';'),
          (episode.symptoms || '').replace(/,/g, ';'),
          (episode.location || '').replace(/,/g, ';'),
          (episode.activities_before || '').replace(/,/g, ';'),
          (episode.medications_taken || '').replace(/,/g, ';'),
          (episode.notes || '').replace(/,/g, ';')
        ];
        csvContent += row.map(field => `"${field}"`).join(',') + '\n';
      });

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="vertigo-episodes-${new Date().toISOString().split('T')[0]}.csv"`);
      res.setHeader('Cache-Control', 'no-cache');

      return res.status(200).send(csvContent);
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Export API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}