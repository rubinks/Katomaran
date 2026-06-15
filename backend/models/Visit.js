import pool from '../config/database.js';

export class Visit {
  static async create({ urlId, ipAddress, browser, device }) {
    const [result] = await pool.execute(
      'INSERT INTO visits (url_id, ip_address, browser, device) VALUES (?, ?, ?, ?)',
      [urlId, ipAddress, browser, device]
    );
    return result.insertId;
  }

  static async findByUrlId(urlId, limit = 50) {
    // Some MySQL drivers don't allow parameter binding for LIMIT,
    // so ensure `limit` is a number and interpolate it safely.
    const safeLimit = Number(limit) || 50;
    const [rows] = await pool.execute(
      `SELECT * FROM visits WHERE url_id = ? ORDER BY visited_at DESC LIMIT ${safeLimit}`,
      [urlId]
    );
    return rows;
  }

  static async getDailyClicks(urlId, days = 30) {
    const [rows] = await pool.execute(`
      SELECT 
        DATE(visited_at) as date,
        COUNT(*) as clicks
      FROM visits 
      WHERE url_id = ? 
        AND visited_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      GROUP BY DATE(visited_at)
      ORDER BY date ASC
    `, [urlId, days]);
    
    return rows;
  }

  static async getBrowserStats(urlId) {
    const [rows] = await pool.execute(`
      SELECT 
        browser,
        COUNT(*) as count
      FROM visits 
      WHERE url_id = ?
      GROUP BY browser
      ORDER BY count DESC
    `, [urlId]);
    
    return rows;
  }

  static async getDeviceStats(urlId) {
    const [rows] = await pool.execute(`
      SELECT 
        device,
        COUNT(*) as count
      FROM visits 
      WHERE url_id = ?
      GROUP BY device
      ORDER BY count DESC
    `, [urlId]);
    
    return rows;
  }

  static async getLastVisited(urlId) {
    const [rows] = await pool.execute(
      'SELECT visited_at FROM visits WHERE url_id = ? ORDER BY visited_at DESC LIMIT 1',
      [urlId]
    );
    return rows[0]?.visited_at || null;
  }
}
