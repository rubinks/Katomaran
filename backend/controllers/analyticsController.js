import { URL } from '../models/URL.js';
import { Visit } from '../models/Visit.js';

export const getAnalytics = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const url = await URL.findById(id);
    if (!url) {
      return res.status(404).json({ error: 'URL not found' });
    }

    if (url.user_id !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Gather raw visits and compute analytics in JS to avoid DB aggregate issues
    const visits = await Visit.findByUrlId(id, 1000);

    // Prepare defaults
    const lastVisited = visits[0]?.visited_at || null;

    // Compute browser and device stats
    const browserMap = {};
    const deviceMap = {};
    const dailyMap = {};

    const now = new Date();
    const startDate = new Date(now);
    startDate.setDate(now.getDate() - 29); // last 30 days inclusive

    visits.forEach((v) => {
      const d = new Date(v.visited_at);

      // Browser stats
      const browser = v.browser || 'Unknown';
      browserMap[browser] = (browserMap[browser] || 0) + 1;

      // Device stats
      const device = v.device || 'Unknown';
      deviceMap[device] = (deviceMap[device] || 0) + 1;

      // Daily clicks
      const dateKey = d.toISOString().slice(0, 10);
      if (d >= startDate) {
        dailyMap[dateKey] = (dailyMap[dateKey] || 0) + 1;
      }
    });

    // Build arrays
    const dailyClicks = [];
    for (let i = 0; i < 30; i++) {
      const dt = new Date(startDate);
      dt.setDate(startDate.getDate() + i);
      const key = dt.toISOString().slice(0, 10);
      dailyClicks.push({ date: key, clicks: dailyMap[key] || 0 });
    }

    const browserStats = Object.keys(browserMap).map((k) => ({ browser: k, count: browserMap[k] }));
    const deviceStats = Object.keys(deviceMap).map((k) => ({ device: k, count: deviceMap[k] }));

    res.json({
      url: {
        id: url.id,
        originalUrl: url.original_url,
        shortCode: url.short_code,
        customAlias: url.custom_alias,
        clickCount: url.click_count,
        createdAt: url.created_at,
        expiryDate: url.expiry_date
      },
      analytics: {
        totalClicks: url.click_count,
        lastVisited,
        recentVisits: visits,
        dailyClicks,
        browserStats,
        deviceStats
      }
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
