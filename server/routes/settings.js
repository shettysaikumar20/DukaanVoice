const express = require('express');
const router = express.Router();
const { dbHelper, resetDatabase } = require('../db');

// GET /api/settings
router.get('/', (req, res) => {
  try {
    const settings = dbHelper.get('SELECT * FROM settings WHERE id = 1');
    if (!settings) {
      return res.status(404).json({ success: false, error: 'Settings not found' });
    }

    // Mask Gemini API key for privacy/security
    const hasApiKey = Boolean(settings.gemini_api_key && settings.gemini_api_key.trim() !== '') || Boolean(process.env.GEMINI_API_KEY);
    const maskedKey = settings.gemini_api_key
      ? settings.gemini_api_key.slice(0, 4) + '...' + settings.gemini_api_key.slice(-4)
      : (process.env.GEMINI_API_KEY ? 'ENV-CONFIGURED' : '');

    res.json({
      success: true,
      data: {
        ...settings,
        hasApiKey,
        gemini_api_key_masked: maskedKey,
        gemini_api_key: settings.gemini_api_key ? '••••••••••••••••' : ''
      }
    });
  } catch (err) {
    console.error('Error fetching settings:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/settings
router.put('/', (req, res) => {
  try {
    const { store_name, owner_name, phone, language, currency, gemini_api_key, voice_feedback } = req.body;

    const existing = dbHelper.get('SELECT * FROM settings WHERE id = 1');
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Settings not found' });
    }

    let updatedApiKey = existing.gemini_api_key;
    if (gemini_api_key !== undefined && !gemini_api_key.includes('••••')) {
      updatedApiKey = gemini_api_key.trim();
    }

    dbHelper.run(
      `UPDATE settings 
       SET store_name = ?, owner_name = ?, phone = ?, language = ?, currency = ?, gemini_api_key = ?, voice_feedback = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = 1`,
      [
        store_name !== undefined ? store_name.trim() : existing.store_name,
        owner_name !== undefined ? owner_name.trim() : existing.owner_name,
        phone !== undefined ? phone.trim() : existing.phone,
        language !== undefined ? language.trim() : existing.language,
        currency !== undefined ? currency.trim() : existing.currency,
        updatedApiKey,
        voice_feedback !== undefined ? (voice_feedback ? 1 : 0) : existing.voice_feedback
      ]
    );

    const updated = dbHelper.get('SELECT * FROM settings WHERE id = 1');
    res.json({
      success: true,
      message: 'Settings updated successfully',
      data: {
        ...updated,
        hasApiKey: Boolean(updated.gemini_api_key || process.env.GEMINI_API_KEY),
        gemini_api_key: updated.gemini_api_key ? '••••••••••••••••' : ''
      }
    });
  } catch (err) {
    console.error('Error updating settings:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/settings/reset - reset DB and re-seed sample data
router.post('/reset', (req, res) => {
  try {
    resetDatabase();
    res.json({
      success: true,
      message: 'Database reset and sample Kirana data re-seeded successfully'
    });
  } catch (err) {
    console.error('Error resetting database:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
