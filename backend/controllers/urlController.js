import { URL } from '../models/URL.js';
import { Visit } from '../models/Visit.js';
import { generateQRCode } from '../services/qrService.js';

export const createURL = async (req, res) => {
  try {
    const { originalUrl, customAlias, expiryDate } = req.body;
    const userId = req.user.userId;

    if (!originalUrl) {
      return res.status(400).json({ error: 'Original URL is required' });
    }

    // URL validation using global URL constructor
    try {
      new globalThis.URL(originalUrl);
    } catch {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    // Check if custom alias already exists
    if (customAlias) {
      const existingURL = await URL.findByShortCode(customAlias);
      if (existingURL) {
        return res.status(400).json({ error: 'Custom alias already in use' });
      }
    }

    const result = await URL.create({
      userId,
      originalUrl,
      customAlias,
      expiryDate: expiryDate || null
    });

    const shortUrl = `${process.env.BASE_URL}/${result.shortCode}`;

    res.status(201).json({
      message: 'URL created successfully',
      url: {
        id: result.id,
        originalUrl,
        shortCode: result.shortCode,
        customAlias: result.customAlias,
        shortUrl,
        expiryDate,
        clickCount: 0
      }
    });
  } catch (error) {
    console.error('Create URL error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getURLs = async (req, res) => {
  try {
    const userId = req.user.userId;
    const urls = await URL.findByUserId(userId);

    const urlsWithShortUrl = urls.map(url => ({
      ...url,
      shortUrl: `${process.env.BASE_URL}/${url.short_code}`
    }));

    res.json({ urls: urlsWithShortUrl });
  } catch (error) {
    console.error('Get URLs error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getURL = async (req, res) => {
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

    const shortUrl = `${process.env.BASE_URL}/${url.short_code}`;

    res.json({
      ...url,
      shortUrl
    });
  } catch (error) {
    console.error('Get URL error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateURL = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const { originalUrl, expiryDate } = req.body;

    const url = await URL.findById(id);
    if (!url) {
      return res.status(404).json({ error: 'URL not found' });
    }

    if (url.user_id !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (originalUrl) {
      try {
        new globalThis.URL(originalUrl);
      } catch {
        return res.status(400).json({ error: 'Invalid URL format' });
      }
    }

    const updatedURL = await URL.update(id, { originalUrl, expiryDate });

    const shortUrl = `${process.env.BASE_URL}/${updatedURL.short_code}`;

    res.json({
      message: 'URL updated successfully',
      url: {
        ...updatedURL,
        shortUrl
      }
    });
  } catch (error) {
    console.error('Update URL error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteURL = async (req, res) => {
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

    await URL.delete(id, userId);

    res.json({ message: 'URL deleted successfully' });
  } catch (error) {
    console.error('Delete URL error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getQRCode = async (req, res) => {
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

    const shortUrl = `${process.env.BASE_URL}/${url.short_code}`;
    const qrCode = await generateQRCode(shortUrl);

    res.json({ qrCode });
  } catch (error) {
    console.error('Generate QR code error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.userId;
    const stats = await URL.getDashboardStats(userId);

    res.json({ stats });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
