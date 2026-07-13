# telegram-qx999

A Railway-ready Telegram bot that sends Quotex-style auto signals for M1, M2, and M3 every 5 minutes.

## 24/7 running

This bot is designed to run continuously on Railway or another cloud host. If you run it only on your own laptop, it will stop when your computer is offline.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy the environment template:
   ```bash
   cp .env.example .env
   ```
3. Fill in your Telegram bot token and chat ID.
4. Start the bot:
   ```bash
   npm start
   ```

## Railway deployment

1. Push this repository to GitHub.
2. Create a new Railway project from that repo.
3. Add these environment variables:
   - TELEGRAM_BOT_TOKEN
   - TELEGRAM_CHAT_ID
   - SIGNAL_INTERVAL_MINUTES=5
   - PORT=3000
4. Deploy. Railway keeps the service running 24/7.
5. Open the deployment URL to confirm the app is live.

## Environment variables

- TELEGRAM_BOT_TOKEN: Your Telegram bot token
- TELEGRAM_CHAT_ID: The target chat ID
- SIGNAL_INTERVAL_MINUTES: How often to send signals (default: 5)
- PORT: HTTP port for Railway (default: 3000)

## Commands

- /start: Welcome message with buttons
- /signal: Send one signal immediately

## Quick handoff checklist

- Push the repository to GitHub
- Create a Railway project from that repo
- Add TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, SIGNAL_INTERVAL_MINUTES=5, and PORT=3000
- Deploy and keep the service running 24/7