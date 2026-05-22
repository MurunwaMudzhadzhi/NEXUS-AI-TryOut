// ═══════════════════════════════════════════════════════════════════
//  NEXUS AI — Unified Intelligence Platform
//  Node.js backend  •  No npm install required  •  Node 18+
//
//  Routes:
//    GET  /              → Main app
//    POST /api/chat      → TechMate AI Chat (Groq)
//    POST /api/generate  → Content Generator (Groq)
//    POST /api/sentiment → Sentiment Analysis (Groq)
//    POST /api/save-key  → Save Groq API key
//    GET  /api/health    → Status check
// ═══════════════════════════════════════════════════════════════════

const http = require('http');
const fs   = require('fs');
const path = require('path');

// ── Load .env ──────────────────────────────────────────────────────
const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) {
  fs.readFileSync(envFile, 'utf8').split('\n').forEach(line => {
    const t = line.trim();
    if (!t || t.startsWith('#')) return;
    const i = t.indexOf('=');
    if (i < 1) return;
    const k = t.slice(0, i).trim();
    const v = t.slice(i + 1).trim().replace(/^['"']|['"']$/g, '');
    if (k && !(k in process.env)) process.env[k] = v;
  });
}

const PORT = parseInt(process.env.PORT || '3000', 10);
let   runtimeKey = '';
const getKey = () => runtimeKey || process.env.GROQ_API_KEY || '';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css',
  '.js':   'application/javascript',
  '.json': 'application/json',
  '.ico':  'image/x-icon',
  '.png':  'image/png',
};

// ── Helpers ────────────────────────────────────────────────────────
function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', c => { raw += c; if (raw.length > 4e6) reject(new Error('Body too large')); });
    req.on('end', () => resolve(raw));
    req.on('error', reject);
  });
}

function send(res, status, body, ct = 'application/json') {
  const payload = typeof body === 'string' ? body : JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': ct,
    'Content-Length': Buffer.byteLength(payload),
    'Access-Control-Allow-Origin': '*',
  });
  res.end(payload);
}

function sendJson(res, status, obj)  { send(res, status, obj); }
function sendError(res, status, msg) { sendJson(res, status, { error: msg }); }

// ── Groq API call ─────────────────────────────────────────────────
async function callGroq(messages, model = 'llama-3.3-70b-versatile', maxTokens = 1024) {
  const key = getKey();
  if (!key) throw new Error('NO_KEY');

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method:  'POST',
    headers: {
      'Content-Type':  'application/json',
      'Authorization': `Bearer ${key}`,
    },
    body: JSON.stringify({ model, max_tokens: maxTokens, messages }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message || `Groq error ${res.status}`);
  return data.choices?.[0]?.message?.content || '';
}

// ── Route: /api/save-key ──────────────────────────────────────────
async function handleSaveKey(req, res) {
  const body = JSON.parse(await readBody(req));
  const key  = (body.apiKey || '').trim();
  if (key.length < 10) return sendError(res, 400, 'Invalid key format.');
  runtimeKey = key;
  console.log('[NEXUS] API key set at runtime');
  sendJson(res, 200, { ok: true });
}

// ── Route: /api/chat ──────────────────────────────────────────────
async function handleChat(req, res) {
  const body = JSON.parse(await readBody(req));
  const { message, system_prompt, history = [] } = body;
  if (!message) return sendError(res, 400, 'message required');

  const messages = [
    { role: 'system', content: system_prompt || 'You are a helpful AI assistant.' },
    ...history.slice(-8),
    { role: 'user', content: message },
  ];

  try {
    const reply = await callGroq(messages, 'llama-3.3-70b-versatile', 800);
    sendJson(res, 200, { reply });
  } catch (err) {
    sendError(res, 500, err.message);
  }
}

// ── Route: /api/generate ─────────────────────────────────────────
async function handleGenerate(req, res) {
  const body = JSON.parse(await readBody(req));
  const { prompt, mode = 'text', tone = 'Professional', length = 'Medium', system } = body;
  if (!prompt) return sendError(res, 400, 'prompt required');

  const messages = [
    { role: 'system', content: system || `You are an expert content creator. Generate ${mode} content. Tone: ${tone}. Length: ${length}. Output ONLY the content with no preamble.` },
    { role: 'user', content: prompt },
  ];

  try {
    const output = await callGroq(messages, 'llama-3.3-70b-versatile', 1200);
    sendJson(res, 200, { output });
  } catch (err) {
    sendError(res, 500, err.message);
  }
}

// ── Route: /api/sentiment ─────────────────────────────────────────
async function handleSentiment(req, res) {
  const body = JSON.parse(await readBody(req));
  const { text, mode = 'standard' } = body;
  if (!text) return sendError(res, 400, 'text required');

  const modePrompts = {
    standard: 'Perform standard sentiment analysis.',
    deep:     'Perform deep sentiment analysis including tone profile with 6 specific emotions (e.g. enthusiastic, anxious, resigned, hopeful) and sentence-level breakdown.',
    aspect:   'Perform aspect-based sentiment analysis. Identify 3-6 specific topics/aspects and rate sentiment for each.',
  };

  const systemPrompt = `You are a world-class sentiment analysis engine. ${modePrompts[mode]}
Return ONLY valid JSON — no markdown, no backticks, no explanation.

Required JSON structure:
{
  "overall": "Positive" | "Negative" | "Neutral" | "Mixed",
  "scores": { "positive": <0-100>, "negative": <0-100>, "neutral": <0-100> },
  "confidence": <0-100>,
  "emoji": "<single emoji>",
  "intensity": "Strong" | "Moderate" | "Mild" | "Borderline",
  "summary": "<2-3 sentence analysis>",
  "keywords": [{ "word": "<keyword>", "sentiment": "positive" | "negative" | "neutral" }],
  "sentences": [{ "text": "<sentence>", "sentiment": "positive" | "negative" | "neutral", "score": <-100 to 100> }],
  "aspects": [{ "name": "<aspect>", "sentiment": "positive" | "negative" | "neutral", "detail": "<brief>" }],
  "tones": ["<tone1>", "<tone2>", "<tone3>"],
  "emotions": { "joy": <0-1>, "trust": <0-1>, "fear": <0-1>, "surprise": <0-1>, "sadness": <0-1>, "disgust": <0-1>, "anger": <0-1>, "anticipation": <0-1> },
  "dominant_emotion": "<emotion name>",
  "arc": [<score per sentence, -100 to 100>]
}`;

  try {
    const raw = await callGroq([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Analyse this text:\n\n"${text}"` },
    ], 'llama-3.3-70b-versatile', 1200);

    let parsed;
    try {
      const clean = raw.replace(/```json|```/g, '').trim();
      parsed = JSON.parse(clean);
    } catch {
      return sendError(res, 500, 'Model returned invalid JSON. Please try again.');
    }
    sendJson(res, 200, parsed);
  } catch (err) {
    sendError(res, 500, err.message);
  }
}

// ── Route: /api/health ────────────────────────────────────────────
function handleHealth(res) {
  sendJson(res, 200, {
    status: 'ok',
    engine: 'NEXUS AI v1.0.0',
    hasKey: getKey().length > 10,
    modules: ['TechMate Chat', 'Content Generator', 'Sentiment Analyzer'],
  });
}

// ── Route: /api/check-key ─────────────────────────────────────────
function handleCheckKey(res) {
  sendJson(res, 200, { hasKey: getKey().length > 10 });
}

// ── Static file server ────────────────────────────────────────────
function serveStatic(res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      const fallback = path.join(__dirname, 'public', 'index.html');
      fs.readFile(fallback, (e2, d2) => {
        if (e2) { res.writeHead(404); res.end('Not found'); return; }
        res.writeHead(200, { 'Content-Type': MIME['.html'], 'Content-Length': d2.length });
        res.end(d2);
      });
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const ct  = MIME[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': ct, 'Content-Length': data.length });
    res.end(data);
  });
}

// ── Main router ────────────────────────────────────────────────────
const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, `http://localhost:${PORT}`);
  const method = req.method.toUpperCase();

  // CORS preflight
  if (method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS' });
    return res.end();
  }

  // API routes
  try {
    if (pathname === '/api/health'    && method === 'GET')  return handleHealth(res);
    if (pathname === '/api/check-key' && method === 'GET')  return handleCheckKey(res);
    if (pathname === '/api/save-key'  && method === 'POST') return await handleSaveKey(req, res);
    if (pathname === '/api/chat'      && method === 'POST') return await handleChat(req, res);
    if (pathname === '/api/generate'  && method === 'POST') return await handleGenerate(req, res);
    if (pathname === '/api/sentiment' && method === 'POST') return await handleSentiment(req, res);
    if (pathname.startsWith('/api/'))                       return sendError(res, 404, 'Unknown API route');
  } catch (err) {
    console.error('[NEXUS] Route error:', err);
    return sendError(res, 500, err.message);
  }

  // Static
  const raw      = decodeURIComponent(pathname);
  const filePath = path.join(__dirname, 'public', raw === '/' ? 'index.html' : raw);
  if (!filePath.startsWith(path.join(__dirname, 'public'))) {
    return sendError(res, 403, 'Forbidden');
  }
  serveStatic(res, filePath);
});

server.listen(PORT, () => {
  const keyMsg = getKey().length > 10 ? '✓ GROQ_API_KEY loaded' : '⚠  No key — paste yours in the app Settings';
  console.log(`\n  ◈  NEXUS AI — Unified Intelligence Platform`);
  console.log(`  →  http://localhost:${PORT}`);
  console.log(`  ${keyMsg}`);
  console.log(`\n  Modules: TechMate Chat · Content Generator · Sentiment Analyzer\n`);
});
