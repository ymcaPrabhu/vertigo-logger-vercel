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
      // Execute all queries in parallel for better performance
      const [
        totalResult,
        avgSeverityResult,
        durationStatsResult,
        severityDistResult,
        triggerFreqResult,
        monthlyTrendsResult
      ] = await Promise.all([
        client.query('SELECT COUNT(*) as total FROM episodes'),
        client.query('SELECT AVG(severity) as avg_severity FROM episodes'),
        client.query(`
          SELECT
            AVG(duration_minutes) as average_minutes,
            MIN(duration_minutes) as min_minutes,
            MAX(duration_minutes) as max_minutes,
            PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY duration_minutes) as median_minutes
          FROM episodes
          WHERE duration_minutes IS NOT NULL
        `),
        client.query(`
          SELECT severity, COUNT(*) as count
          FROM episodes
          GROUP BY severity
          ORDER BY severity
        `),
        client.query(`
          SELECT
            COALESCE(NULLIF(triggers, ''), 'No trigger specified') as trigger,
            COUNT(*) as count
          FROM episodes
          GROUP BY triggers
          HAVING COUNT(*) > 0
          ORDER BY count DESC
          LIMIT 10
        `),
        client.query(`
          SELECT
            TO_CHAR(timestamp, 'YYYY-MM') as month,
            COUNT(*) as episode_count,
            AVG(severity) as average_severity
          FROM episodes
          GROUP BY TO_CHAR(timestamp, 'YYYY-MM')
          ORDER BY month DESC
          LIMIT 12
        `)
      ]);

      // Process duration stats
      const durationStats = durationStatsResult.rows[0];
      const duration_stats = {
        average_minutes: parseFloat(durationStats.average_minutes || 0),
        min_minutes: parseInt(durationStats.min_minutes || 0),
        max_minutes: parseInt(durationStats.max_minutes || 0),
        median_minutes: parseFloat(durationStats.median_minutes || 0)
      };

      // Process severity distribution
      const severity_distribution = severityDistResult.rows.map(row => ({
        severity: parseInt(row.severity),
        count: parseInt(row.count)
      }));

      // Process trigger frequency
      const trigger_frequency = triggerFreqResult.rows.map(row => ({
        trigger: row.trigger,
        count: parseInt(row.count)
      }));

      // Process monthly trends
      const monthly_trends = monthlyTrendsResult.rows.map(row => ({
        month: row.month,
        episode_count: parseInt(row.episode_count),
        average_severity: parseFloat(row.average_severity)
      }));

      return res.status(200).json({
        total_episodes: parseInt(totalResult.rows[0].total),
        average_severity: parseFloat(avgSeverityResult.rows[0].avg_severity || 0),
        duration_stats,
        severity_distribution,
        trigger_frequency,
        monthly_trends
      });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Analytics API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}