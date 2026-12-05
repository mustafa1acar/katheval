const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const db = require('../db');
const defaultContent = require('../defaultContent');

// Directory for uploaded media assets (images, logos, banners)
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// GET /api/content - Retrieve the current active site content and settings
router.get('/', async (req, res) => {
  try {
    let content = null;
    const isConnected = db.getIsConnected();

    if (isConnected) {
      const rows = await db.query('SELECT content_json FROM site_content WHERE id = ?', ['main']);
      if (rows && rows.length > 0) {
        try {
          content = typeof rows[0].content_json === 'string' 
            ? JSON.parse(rows[0].content_json) 
            : rows[0].content_json;
        } catch (parseErr) {
          console.warn('[Content API] JSON parse error, falling back to default:', parseErr.message);
        }
      }
    }

    // Fallback to in-memory store if DB query returned nothing or is offline
    if (!content) {
      content = db.inMemoryStore.site_content?.main || defaultContent;
    }

    // Ensure layout structure is present for WordPress-style block system
    if (!content.layout || !content.layout.sections) {
      content.layout = JSON.parse(JSON.stringify(defaultContent.layout));
    }

    // Ensure legal/info pages (About, Privacy Policy, Terms) exist
    if (!content.pages) {
      content.pages = JSON.parse(JSON.stringify(defaultContent.pages));
    } else {
      content.pages = {
        about: content.pages.about || JSON.parse(JSON.stringify(defaultContent.pages.about)),
        privacy: content.pages.privacy || JSON.parse(JSON.stringify(defaultContent.pages.privacy)),
        terms: content.pages.terms || JSON.parse(JSON.stringify(defaultContent.pages.terms)),
      };
    }

    return res.json({
      success: true,
      content
    });
  } catch (err) {
    console.error('[Content API Error]', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch site content: ' + err.message,
      content: defaultContent
    });
  }
});

// PUT /api/content - Update site content (Requires editor or higher)
router.put('/', async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || typeof content !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Invalid content data payload.'
      });
    }

    const contentStr = JSON.stringify(content);

    // 1. Update in-memory store
    if (!db.inMemoryStore.site_content) {
      db.inMemoryStore.site_content = {};
    }
    db.inMemoryStore.site_content.main = content;

    // 2. Persist to MySQL if connected
    const isConnected = db.getIsConnected();
    if (isConnected) {
      await db.query(
        `INSERT INTO site_content (id, content_json) 
         VALUES (?, ?) 
         ON DUPLICATE KEY UPDATE content_json = VALUES(content_json), updated_at = NOW()`,
        ['main', contentStr]
      );
    }

    return res.json({
      success: true,
      message: 'Website content updated and published successfully!',
      content
    });
  } catch (err) {
    console.error('[Content Update Error]', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to save site content: ' + err.message
    });
  }
});

// POST /api/content/reset - Reset content back to original defaults
router.post('/reset', async (req, res) => {
  try {
    const original = JSON.parse(JSON.stringify(defaultContent));
    
    // Reset in-memory
    if (!db.inMemoryStore.site_content) {
      db.inMemoryStore.site_content = {};
    }
    db.inMemoryStore.site_content.main = original;

    // Reset MySQL
    if (db.getIsConnected()) {
      await db.query(
        `INSERT INTO site_content (id, content_json) 
         VALUES (?, ?) 
         ON DUPLICATE KEY UPDATE content_json = VALUES(content_json), updated_at = NOW()`,
        ['main', JSON.stringify(original)]
      );
    }

    return res.json({
      success: true,
      message: 'Website content restored to initial system defaults.',
      content: original
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to reset content: ' + err.message
    });
  }
});

// POST /api/content/upload - Upload an image (base64)
router.post('/upload', async (req, res) => {
  try {
    const { fileData, fileName } = req.body;
    if (!fileData) {
      return res.status(400).json({ success: false, message: 'No file data received.' });
    }

    // Match base64 header (e.g. data:image/png;base64,....)
    const matches = fileData.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    let buffer;
    let ext = '.png';

    if (matches && matches.length === 3) {
      const mimeType = matches[1];
      if (mimeType.includes('jpeg') || mimeType.includes('jpg')) ext = '.jpg';
      else if (mimeType.includes('png')) ext = '.png';
      else if (mimeType.includes('webp')) ext = '.webp';
      else if (mimeType.includes('svg')) ext = '.svg';
      else if (mimeType.includes('gif')) ext = '.gif';

      buffer = Buffer.from(matches[2], 'base64');
    } else {
      buffer = Buffer.from(fileData, 'base64');
    }

    const safeName = (fileName ? fileName.replace(/[^a-zA-Z0-9_-]/g, '_') : 'upload') + '_' + Date.now() + ext;
    const targetPath = path.join(uploadsDir, safeName);

    fs.writeFileSync(targetPath, buffer);

    const publicUrl = `/uploads/${safeName}`;

    return res.json({
      success: true,
      message: 'Image uploaded successfully!',
      url: publicUrl
    });
  } catch (err) {
    console.error('[Upload Error]', err.message);
    return res.status(500).json({
      success: false,
      message: 'Image upload failed: ' + err.message
    });
  }
});

module.exports = router;
