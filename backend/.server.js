const express = require('express');
const bodyParser = require('body-parser');
const fetch = require('node-fetch'); // or global fetch in newer Node versions
require('dotenv').config();

const app = express();
app.use(bodyParser.json({limit:'10mb'}));
app.use(express.static('../frontend')); // serve frontend files when testing locally

// Load API key from env
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
if(!GEMINI_API_KEY) console.warn('Set GEMINI_API_KEY in .env before running');

// Utility: call Gemini (replace endpoint with actual Google Generative endpoint)
async function callGemini(prompt) {
  // Replace this placeholder with the real Gemini HTTP call. Example:
  const url = 'https://generativeapi.example/v1/generate'; // <-- replace
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GEMINI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      prompt,
      // add model, temperature, max tokens as needed
    })
  });
  const data = await resp.json();
  // adapt to Gemini's response shape
  return data;
}

app.post('/api/summarize', async (req, res) => {
  try {
    const {pdf_base64, level} = req.body;
    // In real flow: send pdf_base64 to a PDF text extractor (or extract in frontend) then prompt model
    // For speed: prompt to summarize plain text. Here we fake extraction:
    const prompt = `Summarize the following PDF text at ${level} level:\n\n(Extracted text placeholder)\n\nPDF_BASE64_LENGTH=${pdf_base64.length}`;
    const out = await callGemini(prompt);
    res.json({summary: out?.text || JSON.stringify(out)});
  } catch (err) { res.status(500).json({error: err.message}); }
});

app.post('/api/notes', async (req, res) => {
  try {
    const {text} = req.body;
    const prompt = `Convert this text into concise structured notes with bullets and headings:\n\n${text}`;
    const out = await callGemini(prompt);
    res.json({notes: out?.text || JSON.stringify(out)});
  } catch (err) { res.status(500).json({error: err.message}); }
});

app.post('/api/quiz', async (req, res) => {
  try {
    const {text, difficulty} = req.body;
    const prompt = `Generate 5 MCQs from this content (difficulty: ${difficulty}). Provide choices and mark the correct answer.\n\n${text}`;
    const out = await callGemini(prompt);
    res.json({quiz: out?.text || JSON.stringify(out)});
  } catch (err) { res.status(500).json({error: err.message}); }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend listening on ${PORT}`));
