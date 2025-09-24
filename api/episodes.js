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

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
};

export default async function handler(req, res) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).json({});
  }

  try {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');

    if (req.method === 'GET') {
      return await handleGetEpisodes(req, res);
    } else if (req.method === 'POST') {
      return await handleCreateEpisode(req, res);
    } else {
      return res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Episodes API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function handleGetEpisodes(req, res) {
  if (!pool) {
    return res.status(500).json({ error: 'Database pool not initialized' });
  }

  let client;
  try {
    console.log('Attempting to connect to database...');
    client = await pool.connect();
    console.log('Database connected successfully');

    const result = await client.query('SELECT * FROM episodes ORDER BY timestamp DESC');
    console.log(`Found ${result.rows.length} episodes`);

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error('Database query error:', error);
    return res.status(500).json({
      error: 'Database query failed',
      details: error.message,
      code: error.code
    });
  } finally {
    if (client) client.release();
  }
}

async function handleCreateEpisode(req, res) {
  if (!pool) {
    return res.status(500).json({ error: 'Database pool not initialized' });
  }

  const episode = req.body;
  let client;

  try {
    client = await pool.connect();

    const query = `
      INSERT INTO episodes (timestamp, duration_minutes, severity, triggers, symptoms, location, activities_before, medications_taken, notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    const values = [
      episode.timestamp || new Date().toISOString(),
      episode.duration_minutes,
      episode.severity,
      episode.triggers,
      episode.symptoms,
      episode.location,
      episode.activities_before,
      episode.medications_taken,
      episode.notes,
    ];

    const result = await client.query(query, values);
    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create episode error:', error);
    return res.status(500).json({
      error: 'Failed to create episode',
      details: error.message
    });
  } finally {
    if (client) client.release();
  }
}