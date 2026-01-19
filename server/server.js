const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const session = require('express-session');
const path = require('path');
const auth = require('./auth');
const chatHandler = require('./chatHandler');
// Добавь для корректной работы на Railway
const PORT = process.env.PORT || 3000;

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Конфигурация сессий
app.use(session({
  secret: 'messenger-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }
}));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

// Инициализация данных
auth.initializeUsers();
chatHandler.initializeMessages();

// Маршруты
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = auth.authenticateUser(email, password);

  if (user) {
    req.session.user = user;
    res.json({ success: true, user });
  } else {
    res.status(401).json({ success: false, error: 'Неверный email или пароль' });
  }
});

app.get('/api/current-user', (req, res) => {
  if (req.session.user) {
    res.json({ success: true, user: req.session.user });
  } else {
    res.status(401).json({ success: false });
  }
});

app.get('/api/users', (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ success: false });
  }
  res.json({ success: true, users: auth.getAllUsers() });
});

app.get('/api/messages', (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ success: false });
  }
  res.json({ success: true, messages: chatHandler.getMessages() });
});

app.post('/api/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

// Middleware проверки аутентификации
const requireAuth = (req, res, next) => {
  if (!req.session.user) {
    return res.redirect('/');
  }
  next();
};

// Защищенные маршруты
app.get('/chat', requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, '../public/chat.html'));
});

// Обработка WebSocket соединений
io.on('connection', (socket) => {
  console.log('Новое WebSocket соединение');

  socket.on('join', (user) => {
    socket.user = user;
    socket.join('main-chat');
    console.log(`${user.name} присоединился к чату`);
  });

  socket.on('send-message', (data) => {
    const message = chatHandler.addMessage(data);
    io.to('main-chat').emit('new-message', message);
  });

  socket.on('disconnect', () => {
    if (socket.user) {
      console.log(`${socket.user.name} отключился`);
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
  console.log('Доступные пользователи:');
  console.log('1. Email: user1@mail.com, Пароль: 123456');
  console.log('2. Email: user2@mail.com, Пароль: 123456');
  console.log(`Откройте в браузере: http://localhost:${PORT}`);
});