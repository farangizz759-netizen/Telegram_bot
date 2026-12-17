# Railway deploy

The Express API, Telegram bot, and Mini App run in one Node.js service. Railway builds the included Dockerfile.

## Variables

Add these in Railway under the service's Variables. Keep `BOT_TOKEN` private and do not commit a filled `.env` file.

- `BOT_TOKEN`: fresh token from BotFather
- `BOT_USERNAME`: bot username without `@`
- `MINI_APP_URL`: public HTTPS domain Railway assigns to this service
- `ADMIN_IDS`: optional comma-separated Telegram user IDs
- `ADMIN_USERNAMES`: optional comma-separated usernames
- `DATA_DIR`: `/app/persistent/data`
- `UPLOADS_DIR`: `/app/persistent/uploads`

Railway supplies `PORT` automatically.

## Persistent storage

Create one Railway volume and mount it at `/app/persistent`. The app stores its JSON database and uploads under that volume using `DATA_DIR` and `UPLOADS_DIR`.

## Start

The Dockerfile installs dependencies, builds the Mini App, and runs `npm start`. The health endpoint is `/api/health`.

After the Railway domain is available, set `MINI_APP_URL` to that HTTPS URL and redeploy. In BotFather, set the Mini App URL to the same address.

Railway's free plan includes $5 of monthly usage. If the service uses its allowance, it stops until the next billing cycle. See https://docs.railway.com/pricing/free-plan.
