# Telegram reading bot

This project contains a Telegram bot, its Mini App frontend, an Express API, and an admin interface.

## Run locally

1. Install Node.js 22 or newer.
2. Copy `.env.example` to `.env` and fill in the bot settings.
3. Run `npm install --legacy-peer-deps`.
4. Run `npm run build`.
5. Run `npm start`.

Never commit `.env`; it contains private credentials. See [DEPLOY.md](DEPLOY.md) for Railway setup and persistent storage.
