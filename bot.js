// Adil Rent Support Bot
// Запускается на сервере Node.js
// npm install node-telegram-bot-api

const TelegramBot = require('node-telegram-bot-api');

const TOKEN = '8364641639:AAGoO5FvAEtSXkP0fQbanaGQ54qRWn5l6D0';
const ADMIN_ID = 5842803331;

const bot = new TelegramBot(TOKEN, {polling: true});

// Хранилище активных чатов пользователей
const userChats = {};

// ── СТАРТ ────────────────────────────────────────────────────
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const name = msg.from.first_name || 'Пользователь';
  
  bot.sendMessage(chatId, 
    `👋 Привет, ${name}!\n\n` +
    `Добро пожаловать в поддержку *Adil* — аренда жилья и машин в Медине.\n\n` +
    `Напиши своё сообщение и мы ответим в ближайшее время. ⬇️`,
    {
      parse_mode: 'Markdown',
      reply_markup: {
        keyboard: [
          ['🏠 Проблема с квартирой', '🚗 Проблема с машиной'],
          ['💳 Вопрос по оплате', '📋 Другой вопрос']
        ],
        resize_keyboard: true
      }
    }
  );
});

// ── ВХОДЯЩИЕ СООБЩЕНИЯ ────────────────────────────────────────
bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;
  const name = msg.from.first_name || '';
  const lastName = msg.from.last_name || '';
  const username = msg.from.username ? '@' + msg.from.username : 'нет username';

  // Игнорируем команды
  if (text && text.startsWith('/')) return;

  // Если это ответ от админа на форвардное сообщение
  if (chatId === ADMIN_ID && msg.reply_to_message) {
    // Найти кому ответить
    const replyText = msg.reply_to_message.text || '';
    const idMatch = replyText.match(/ID: (\d+)/);
    if (idMatch) {
      const userId = parseInt(idMatch[1]);
      bot.sendMessage(userId, 
        `💬 *Ответ от поддержки Adil:*\n\n${text}`,
        {parse_mode: 'Markdown'}
      );
      bot.sendMessage(ADMIN_ID, '✅ Ответ отправлен пользователю');
    }
    return;
  }

  // Если сообщение от пользователя — пересылаем админу
  if (chatId !== ADMIN_ID) {
    // Сохраняем чат
    userChats[chatId] = {name, lastName, username};

    // Отправляем пользователю подтверждение
    bot.sendMessage(chatId, 
      '✅ Ваше сообщение принято! Мы ответим в ближайшее время.\n\n' +
      '⏱ Обычно отвечаем в течение 1-2 часов.'
    );

    // Пересылаем админу
    const adminMsg = 
      `📩 *Новое сообщение в поддержку*\n\n` +
      `👤 *Имя:* ${name} ${lastName}\n` +
      `🔗 *Username:* ${username}\n` +
      `🆔 *ID:* ${chatId}\n\n` +
      `💬 *Сообщение:*\n${text}\n\n` +
      `_Ответь на это сообщение чтобы написать пользователю_`;

    bot.sendMessage(ADMIN_ID, adminMsg, {parse_mode: 'Markdown'});
  }
});

// ── ОШИБКИ ────────────────────────────────────────────────────
bot.on('polling_error', (error) => {
  console.error('Polling error:', error.message);
});

console.log('🤖 Adil Support Bot запущен!');
console.log('📨 Сообщения будут приходить на ID:', ADMIN_ID);
