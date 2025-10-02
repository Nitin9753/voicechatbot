# Voice ChatGPT-Style Bot

A minimal voice-enabled chat web app with a ChatGPT-like UI. No user API key entry needed by visitors; the backend proxies requests to OpenRouter.

- Provider: OpenRouter only
- Default model: `openrouter/auto` (configurable)

## Quickstart (Local)

1) Install deps

```bash
npm install
```

2) Configure environment

Create `.env` and set your OpenRouter key:

```bash
cat > .env << 'EOF'
OPENROUTER_API_KEY=your_openrouter_api_key_here
OPENROUTER_BASE_URL=https://openrouter.ai/api
OPENROUTER_MODEL=openrouter/auto
PORT=3000
EOF
```

3) Run

```bash
npm run dev
```

Open `http://localhost:3000`.

## Deploy – Render

1) Push this folder to a GitHub repo.
2) Create a new Web Service on Render:
  - Build command: `npm install`
  - Start command: `npm start`
  - Environment Variables:
    - `OPENROUTER_API_KEY=...`
    - (optional) `OPENROUTER_MODEL=openrouter/auto`
3) Share your Render URL.

## Deploy – Vercel

1) Import the repo in Vercel.
2) Set Environment Variables:
  - `OPENROUTER_API_KEY` (required)
  - `OPENROUTER_MODEL` (optional)
3) Deploy. If asked, choose framework: Other.

## Notes

- STT/TTS uses browser Web Speech APIs. For best results, test in Chrome.
- You can change the model via `OPENROUTER_MODEL` or edit `server.js`.
- The UI is optimized to resemble ChatGPT’s chat layout.

## Security

Do not commit real API keys. Use environment variables on your host.
