import { nanoid } from 'nanoid';
import pool from '../config/database.js';

export class URL {
  static async create({ userId, originalUrl, customAlias, expiryDate }) {
    const shortCode = customAlias || nanoid(8);
    
    const [result] = await pool.execute(
      'INSERT INTO urls (user_id, original_url, short_code, custom_alias, expiry_date) VALUES (?, ?, ?, ?, ?)',
      [userId, originalUrl, shortCode, customAlias || shortCode, expiryDate || null]
    );
    
    return {
      id: result.insertId,
      shortCode,
      customAlias: customAlias || shortCode
    };
  }

  static async findByUserId(userId) {
    const [rows] = await pool.execute(
      'SELECT * FROM urls WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT * FROM urls WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  static async findByShortCode(shortCode) {
    const [rows] = await pool.execute(
      'SELECT * FROM urls WHERE short_code = ? OR custom_alias = ?',
      [shortCode, shortCode]
    );
    return rows[0];
  }

  static async update(id, { originalUrl, expiryDate }) {
    const updates = [];
    const values = [];

    if (originalUrl) {
      updates.push('original_url = ?');
      values.push(originalUrl);
    }

    if (expiryDate !== undefined) {
      updates.push('expiry_date = ?');
      values.push(expiryDate);
    }

    if (updates.length === 0) return null;

    values.push(id);
    const query = `UPDATE urls SET ${updates.join(', ')} WHERE id = ?`;
    
    await pool.execute(query, values);
    return this.findById(id);
  }

  static async delete(id, userId) {
    const [result] = await pool.execute(
      'DELETE FROM urls WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return result.affectedRows > 0;
  }

  static async incrementClickCount(id) {
    await pool.execute(
      'UPDATE urls SET click_count = click_count + 1 WHERE id = ?',
      [id]
    );
  }

  static async getDashboardStats(userId) {
    const [stats] = await pool.execute(`
      SELECT 
        COUNT(*) as totalUrls,
        SUM(click_count) as totalClicks,
        COUNT(CASE WHEN expiry_date IS NULL OR expiry_date > NOW() THEN 1 END) as activeUrls,
        COUNT(CASE WHEN expiry_date IS NOT NULL AND expiry_date <= NOW() THEN 1 END) as expiredUrls
      FROM urls 
      WHERE user_id = ?
    `, [userId]);
    
    return stats[0];
  }
}
