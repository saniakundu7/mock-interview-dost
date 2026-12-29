Dost AI
=======

A ChatGPT-style daily task helper. Pick a mode (General Chat, Write Message/Email, Plan My Day, or Mock Interview) and a language (English or Hinglish), then talk to Dost AI one message at a time. Mock Interview mode gives structured feedback after each answer (what was good, what to improve, a better sample answer) and ends after 5 questions.

Built with plain HTML/CSS/JS and a Vercel serverless function that calls the Groq API. No database, no login — the API key never reaches the frontend.

## Stack

- Frontend: `index.html`, `style.css`, `app.js` (plain JS, no build step)
- API: `api/chat.js` (Vercel serverless function, Node runtime)
- LLM: Groq Chat Completions (`https://api.groq.com/openai/v1/chat/completions`)

## Model

Default model: `openai/gpt-oss-20b` — a current reasoning model on Groq (131k context window). Override with `GROQ_MODEL` in your environment. See available models at https://console.groq.com/docs/models or list them with:

curl https://api.groq.com/openai/v1/models -H "Authorization: Bearer $GROQ_API_KEY"

## Modes

- **General Chat** — open-ended conversation in English or Hinglish.
- **Write Message / Email** — Dost AI helps you draft messages and emails (asks about topic, recipient, tone).
- **Plan My Day** — Dost AI builds a structured daily plan with time blocks from your priorities and constraints.
- **Mock Interview** — one interview question at a time for a job role of your choice, with feedback after each answer. Ends after 5 questions.

The job role prompt only appears for Mock Interview mode. English mode also corrects grammar briefly; Hinglish mode does not correct grammar.

## Local run

1. Clone the repo:
   git clone <your-repo-url>
   cd mock-interview-dost
2. Copy the example env file and add your Groq API key:
   cp .env.example .env
   # Edit .env and paste your key from https://console.groq.com/keys
3. Install the Vercel CLI (for local serverless emulation):
   npm i -g vercel
   vercel dev
4. Open http://localhost:3000, pick a mode and language, then start.

`vercel dev` reads `.env` automatically, so `GROQ_API_KEY` and `GROQ_MODEL` are available to `api/chat.js`.

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import it in Vercel (vercel.com) — it detects the `api/` folder automatically.
3. Add Environment Variables in Project Settings → Environment Variables:
   - GROQ_API_KEY = your Groq API key
   - GROQ_MODEL = openai/gpt-oss-20b (optional)
4. Redeploy. Visit your `.vercel.app` URL.

Do not commit `.env` — it is listed in `.gitignore`.

## Files

- `api/chat.js` — serverless proxy to Groq. Reads `GROQ_API_KEY`/`GROQ_MODEL` from env, forwards the conversation, returns the reply. Uses `include_reasoning: false` so reasoning is never returned to the user, retries once on an empty reply, and falls back to a friendly "please try again" message. The key is never exposed to the browser.
- `index.html`, `style.css`, `app.js` — frontend. Manages mode, language, role, and conversation state in memory and posts to `/api/chat`.
- `.env.example` — copy to `.env` and fill in your key (placeholder only, no real key).
- `.gitignore` — excludes `.env`, `node_modules`, `.vercel`, logs.

## How to test

Without an API key (UI only):
Open `index.html` directly in a browser. The setup screen works, but clicking Start will show an error because there is no `/api/chat` backend unless served via Vercel.

With a real key:
1. Get a free key at https://console.groq.com/keys.
2. Run `cp .env.example .env` and paste the key.
3. Run `vercel dev` and open http://localhost:3000.
4. Pick a mode and language. For Mock Interview, pick a job role too.
5. Send a message → Dost AI replies. In English mode you may see a brief grammar correction.
6. Switch to Hinglish mode → replies come in Hinglish with no grammar correction.
7. In Mock Interview mode, after 5 answers the interview ends.

Verify the key stays off the frontend: open browser DevTools → Network, inspect the POST to `/api/chat` — the request contains no `Authorization` header; the header is added only inside the serverless function.
