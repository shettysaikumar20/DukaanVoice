const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { dbHelper } = require('../db');
const { parseVoiceCommand, parseVoiceList } = require('../services/nlpService');
const { answerBusinessQuestion, getFinancialContext } = require('../services/assistantService');

// POST /api/ai/parse - parse voice transcript into draft transaction
router.post('/parse', async (req, res) => {
  try {
    const { text, language = 'en' } = req.body;
    if (!text || text.trim() === '') {
      return res.status(400).json({ success: false, error: 'Voice text is required' });
    }

    // Get current settings to retrieve API key if configured
    const settings = dbHelper.get('SELECT gemini_api_key FROM settings WHERE id = 1');
    const apiKey = settings?.gemini_api_key || process.env.GEMINI_API_KEY;

    // Get active customers and products for entity resolution
    const customers = dbHelper.query('SELECT id, name FROM customers');
    const products = dbHelper.query('SELECT id, name, category, selling_price FROM products');

    const result = await parseVoiceCommand(text, apiKey, customers, products);

    res.json({
      success: true,
      data: result.parsed,
      confidence: result.confidence,
      source: result.source
    });
  } catch (err) {
    console.error('AI parse error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/ai/parse-list - parse spoken multi-item shopping/grocery list
router.post('/parse-list', async (req, res) => {
  try {
    const { text, language = 'en' } = req.body;
    if (!text || text.trim() === '') {
      return res.status(400).json({ success: false, error: 'List text is required' });
    }

    const settings = dbHelper.get('SELECT gemini_api_key FROM settings WHERE id = 1');
    const apiKey = settings?.gemini_api_key || process.env.GEMINI_API_KEY;

    const customers = dbHelper.query('SELECT id, name FROM customers');
    const products = dbHelper.query('SELECT id, name, category, selling_price FROM products');

    const result = await parseVoiceList(text, apiKey, customers, products);

    res.json({
      success: true,
      data: result.parsed,
      confidence: result.confidence,
      source: result.source
    });
  } catch (err) {
    console.error('AI list parse error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/ai/transcribe-audio - backend voice-to-text fallback via audio recording
router.post('/transcribe-audio', async (req, res) => {
  try {
    const { audioBase64, mimeType = 'audio/webm', language = 'hi' } = req.body;
    if (!audioBase64) {
      return res.status(400).json({ success: false, error: 'audioBase64 is required' });
    }

    const settings = dbHelper.get('SELECT gemini_api_key FROM settings WHERE id = 1');
    const apiKey = settings?.gemini_api_key || process.env.GEMINI_API_KEY;

    let transcript = '';

    if (apiKey && apiKey.trim() !== '') {
      try {
        const genAI = new GoogleGenerativeAI(apiKey.trim());
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const audioPart = {
          inlineData: {
            data: audioBase64,
            mimeType: mimeType.split(';')[0]
          }
        };

        const result = await model.generateContent([
          `You are an Indian Kirana shop audio transcriber. Listen carefully to this recorded audio snippet spoken by a shopkeeper in Hindi, Hinglish, Telugu, or English.
Transcribe the speech accurately into text.
Examples: "Aaj 500 rupaye ki sales hui", "Ramesh ne 200 rupaye udhaar liya", "Aaj 150 rupaye ka milk kharida".
Output ONLY the transcribed words, without any explanation or quotes.`,
          audioPart
        ]);

        transcript = result.response.text().trim();
      } catch (geminiErr) {
        console.warn('Gemini audio transcription error:', geminiErr.message);
      }
    }

    if (!transcript) {
      return res.status(400).json({
        success: false,
        error: 'Unable to transcribe audio. Please ensure microphone permissions are allowed or use the live text input.'
      });
    }

    // Now parse the transcribed text
    const customers = dbHelper.query('SELECT id, name FROM customers');
    const products = dbHelper.query('SELECT id, name, category, selling_price FROM products');
    const parsedResult = await parseVoiceCommand(transcript, apiKey, customers, products);

    res.json({
      success: true,
      transcript,
      data: parsedResult.parsed,
      confidence: parsedResult.confidence,
      source: 'backend_audio_transcribe'
    });
  } catch (err) {
    console.error('Audio transcription error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/ai/ask - answer business intelligence questions
router.post('/ask', async (req, res) => {
  try {
    const { question, language = 'hi' } = req.body;
    if (!question || question.trim() === '') {
      return res.status(400).json({ success: false, error: 'Question is required' });
    }

    const settings = dbHelper.get('SELECT gemini_api_key, language FROM settings WHERE id = 1');
    const apiKey = settings?.gemini_api_key || process.env.GEMINI_API_KEY;
    const activeLang = language || settings?.language || 'hi';

    const result = await answerBusinessQuestion(question, apiKey, activeLang);

    res.json({
      success: true,
      answer: result.answer,
      source: result.source,
      metrics: result.contextMetrics
    });
  } catch (err) {
    console.error('AI Assistant question error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/ai/quick-stats - helper endpoint for AI assistant state
router.get('/quick-stats', (req, res) => {
  try {
    const context = getFinancialContext();
    res.json({
      success: true,
      data: context
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
