const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const { generateSignal } = require('./signalGenerator');

function loadEnvFile() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) {
    return;
  }

  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const separatorIndex = trimmed.indexOf('=');
    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    let value = trimmed.slice(separatorIndex + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile();

const botToken = process.env.TELEGRAM_BOT_TOKEN || process.env.BOT_TOKEN;
const chatId = process.env.TELEGRAM_CHAT_ID || process.env.CHAT_ID;
const signalIntervalMinutes = Number(process.env.SIGNAL_INTERVAL_MINUTES || 5);
const port = Number(process.env.PORT || 3000);

function buildMainKeyboard() {
  return {
    keyboard: [
      [{ text: 'Auto Signal' }, { text: 'Admin' }],
      [{ text: 'Contact' }, { text: 'Group' }]
    ],
    resize_keyboard: true,
    one_time_keyboard: false
  };
}

function postTelegramMessage(text, extraOptions = {}) {
  if (!botToken || !chatId) {
    console.warn('Telegram credentials are not configured yet. Skipping send.');
    return Promise.resolve(false);
  }

  const payload = new URLSearchParams({
    chat_id: chatId,
    text,
    disable_web_page_preview: 'true',
    ...extraOptions
  });

  const options = {
    hostname: 'api.telegram.org',
    path: `/bot${botToken}/sendMessage`,
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Content-Length': Buffer.byteLength(payload.toString())
    }
  };

  return new Promise((resolve) => {
    const req = https.request(options, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          console.log('Signal sent successfully.');
          resolve(true);
        } else {
          console.error('Telegram send failed:', res.statusCode, body);
          resolve(false);
        }
      });
    });

    req.on('error', (error) => {
      console.error('Telegram request failed:', error.message);
      resolve(false);
    });

    req.write(payload.toString());
    req.end();
  });
}

function sendPeriodicSignal() {
  const signal = generateSignal();
  console.log('Sending signal:', signal.message);
  return postTelegramMessage(signal.message);
}

function handleStartCommand(chatIdValue) {
  const welcomeText = 'Welcome to QX999 Auto Signal Bot. Tap the buttons below to access signals, admin help, contact, or the group.';
  return postTelegramMessage(welcomeText, { chat_id: chatIdValue || chatId, reply_markup: JSON.stringify(buildMainKeyboard()) });
}

function pollUpdates(offset = 0) {
  if (!botToken) {
    return;
  }

  const options = {
    hostname: 'api.telegram.org',
    path: `/bot${botToken}/getUpdates?offset=${offset}&timeout=30`,
    method: 'GET'
  };

  const req = https.request(options, (res) => {
    let body = '';
    res.setEncoding('utf8');
    res.on('data', (chunk) => {
      body += chunk;
    });
    res.on('end', () => {
      try {
        const data = JSON.parse(body);
        if (data.ok && Array.isArray(data.result)) {
          for (const update of data.result) {
            const messageText = update.message?.text || '';
            if (messageText === '/signal') {
              sendPeriodicSignal();
            }
            if (messageText === '/start' || messageText === 'Auto Signal') {
              handleStartCommand(update.message?.chat?.id);
            }
            if (messageText === 'Admin') {
              postTelegramMessage('Admin contact: @QxAbir', { chat_id: update.message?.chat?.id || chatId });
            }
            if (messageText === 'Contact') {
              postTelegramMessage('Contact support: @QxAbir', { chat_id: update.message?.chat?.id || chatId });
            }
            if (messageText === 'Group') {
              postTelegramMessage('Join the signal group: @Qx99signals', { chat_id: update.message?.chat?.id || chatId });
            }
            offset = Math.max(offset, (update.update_id || 0) + 1);
          }
        }
      } catch (error) {
        console.error('Failed to parse Telegram updates:', error.message);
      }

      setTimeout(() => pollUpdates(offset), 1000);
    });
  });

  req.on('error', (error) => {
    console.error('Polling error:', error.message);
    setTimeout(() => pollUpdates(offset), 3000);
  });

  req.end();
}

function startServer() {
  const server = http.createServer((req, res) => {
    if (req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, service: 'telegram-qx999' }));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('QX999 Telegram bot is running.');
  });

  server.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });

  if (botToken) {
    pollUpdates();
  }

  setInterval(() => {
    sendPeriodicSignal();
  }, signalIntervalMinutes * 60 * 1000);

  if (botToken && chatId) {
    console.log(`Quotex auto-signals enabled every ${signalIntervalMinutes} minute(s).`);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = {
  startServer,
  postTelegramMessage,
  sendPeriodicSignal,
  buildMainKeyboard
};
