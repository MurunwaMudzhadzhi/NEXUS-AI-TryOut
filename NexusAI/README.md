# NEXUS AI — Unified Intelligence Platform

> **Week 4 Individual Project** · AI Solution Development & Portfolio Finalization  
> Integrates three complete AI modules into one polished full-stack web application.

---

## What Is NEXUS AI?

NEXUS AI combines three previously separate AI projects into a single unified platform:

| Module | Description | Tech |
|--------|-------------|------|
| **💬 TechMate AI Chat** | Stream-based IT tutor chatbot with quiz engine, resources & roadmap | Groq LLM · System prompts |
| **✦ Content Generator** | Text, code and image-prompt generator with library & prompt manager | Groq LLM · 18 templates |
| **◉ Sentiment Analyser** | 8-emotion Plutchik sentiment engine with deep dive & aspect modes | Groq LLM · Chart.js |

Everything runs from a **single Node.js server** with **zero npm dependencies** — just Node 18+ and a free Groq API key.

---

## Quick Start

### 1. Get a free Groq API key
Sign up at [console.groq.com](https://console.groq.com) — it takes 30 seconds.

### 2. Set your key
```bash
# Option A: environment variable (recommended for deployment)
cp .env.example .env
# Edit .env and paste your key: GROQ_API_KEY=gsk_...

# Option B: paste it in the app
# Start the server, open the app, go to Settings → API Key
```

### 3. Start the server
```bash
node server.js
# or for auto-restart on file changes (Node 18+):
node --watch server.js
```

### 4. Open the app
```
http://localhost:3000
```

---

## Project Structure

```
NexusAI/
├── server.js          # Node.js backend — zero dependencies
├── package.json       # Project metadata
├── .env.example       # Environment variable template
├── .gitignore
├── README.md
└── public/
    └── index.html     # Complete frontend — all CSS + JS in one file
```

---

## Features

### 💬 TechMate AI Chat
- **4 study streams**: Network Management, Software Development, Cybersecurity, Cloud Computing
- **Contextual system prompts** per stream — Llama 3.3 70B acts as a domain expert
- **Quiz engine** with 3 difficulty levels (Easy/Medium/Hard), timer, XP scoring and explanations
- **Quick chips** — one-click topic starters per stream
- **Study resources** panel with 6 curated links per stream
- **Project roadmap** panel with 5-phase execution plan
- **XP bar** that tracks progress across sessions

### ✦ Content Generator
- **3 output modes**: Text (✍️), Code (💻), Image Prompt (🎨)
- **18 built-in templates** across all modes (product launches, React components, cinematic prompts...)
- **Tone & length controls**: Professional / Casual / Creative / Technical · Short / Medium / Long
- **Content Library**: saves all generations with search, filter and export
- **Prompt Manager**: 18 built-in + unlimited custom templates, filterable by mode
- **Auto-save** to library with stats (generation time, word count)

### ◉ Sentiment Analyser
- **3 analysis modes**:
  - **Standard** — overall sentiment, polarity scores, keywords, sentence breakdown
  - **Deep Dive** — adds tone profile tags and emotion arc
  - **Aspect-based** — identifies specific topics and rates sentiment for each
- **8-emotion Plutchik profile** (Joy, Trust, Fear, Surprise, Sadness, Disgust, Anger, Anticipation)
- **Sentence-level breakdown** with individual scores
- **Keyword cloud** with positive/negative/neutral colour coding
- **Analysis history** — click any recent item to reload
- **4 quick sample texts** for instant testing

### 📊 Insights Report
- Pre-generated analysis of a 30-review customer corpus
- Interactive Chart.js timeline and donut distribution charts
- 8-emotion Plutchik profile averaged across the corpus
- Category breakdown table (Product Quality, Delivery, Customer Service, Price, Overall)
- Notable extreme reviews with compound scores
- Exportable as standalone HTML

### 📋 Prompt Engineering Case Study
- 6 A/B experiments documenting prompt improvements across all 3 modules
- Quantified improvement scores (Control vs. Engineered)
- Key findings and summary comparison table
- Exportable as standalone HTML for portfolio submission

---

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/` | Serves the main application |
| `GET` | `/api/health` | Server status + key check |
| `GET` | `/api/check-key` | Returns whether a key is set |
| `POST` | `/api/save-key` | Save API key to server memory |
| `POST` | `/api/chat` | TechMate AI chat response |
| `POST` | `/api/generate` | Content generation (text/code/image) |
| `POST` | `/api/sentiment` | Sentiment analysis with JSON schema |

### Example: `/api/chat`
```json
// Request
{
  "message": "Explain subnetting",
  "system_prompt": "You are TechMate AI...",
  "history": [{ "role": "user", "content": "..." }]
}

// Response
{ "reply": "Great question! Subnetting is..." }
```

### Example: `/api/sentiment`
```json
// Request
{ "text": "This product is absolutely fantastic!", "mode": "standard" }

// Response
{
  "overall": "Positive",
  "scores": { "positive": 92, "negative": 2, "neutral": 6 },
  "confidence": 95,
  "emoji": "😊",
  "intensity": "Strong",
  "dominant_emotion": "joy",
  ...
}
```

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl/Cmd + K` | Jump to Content Generator |
| `Escape` | Close open modal |
| `Enter` in chat | Send message |
| `Enter` in generator | Run generation |
| `Shift + Enter` | New line (chat / generator) |

---

## Standalone Mode (no server)

If you open `public/index.html` directly in a browser **without** running the server, NEXUS AI automatically switches to **standalone mode** — it calls the Groq API directly from the browser using a key you paste in Settings → API Key.

> ⚠️ Standalone mode exposes your API key in the browser. Use server mode for any shared or deployed environment.

---

## Deployment

### Render (recommended — free tier)
1. Push to GitHub
2. Create a new **Web Service** on [render.com](https://render.com)
3. Set build command: `echo "no build"` (or leave blank)
4. Set start command: `node server.js`
5. Add environment variable: `GROQ_API_KEY=gsk_...`
6. Deploy ✓

### Railway
```bash
railway init
railway add --variable GROQ_API_KEY=gsk_...
railway up
```

### Any VPS / Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js 18+ (zero npm dependencies — uses built-in `http`, `fs`, `path`) |
| Frontend | Vanilla HTML/CSS/JavaScript (single file, ~1,500 lines) |
| AI | Groq API · `llama-3.3-70b-versatile` |
| Charts | Chart.js 4.4 (CDN) |
| Fonts | Google Fonts — Outfit, Space Mono, Syne |

---

## Portfolio Checklist

- [x] Functional prototype (full working application)
- [x] End-to-end AI solution (chat + generation + sentiment)
- [x] Prompt Engineering Case Study (6 A/B experiments)
- [x] Insights Report (pre-generated corpus analysis)
- [x] Standalone HTML — runs without any install
- [x] Server mode — production-ready Node.js backend
- [x] Deployment-ready (Render/Railway/Docker)
- [x] README with setup instructions
- [x] `.env.example` for environment configuration

---

## Module Origin

| NEXUS AI Module | Original Project |
|----------------|-----------------|
| TechMate AI Chat | CipherCore NextGen (Flask → Node.js, redesigned) |
| Content Generator | ContentGen AI Groq (Node.js, redesigned) |
| Sentiment Analyser | LuminaSenAna (Python → Groq API, redesigned) |

All three were redesigned and unified under a single architecture with shared navigation, shared API key management, shared settings and a unified dark-mode design system.

---

*NEXUS AI · Week 4 Individual Project · AI Solution Development & Portfolio Finalization*
