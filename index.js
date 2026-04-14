const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static('.'));

const db = new sqlite3.Database('./test.db');

// Подготавливаем таблицу один раз при запуске
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    password TEXT NOT NULL
  )`);        
});

// Регистрация
app.post('/register', (req, res) => {
  const { name, password } = req.body;

  if (!name || !password) {
    return res.status(400).send("Имя и пароль обязательны");
  }

  const stmt = db.prepare("INSERT INTO users (name, password) VALUES (?, ?)");
  stmt.run(name, password, function (err) {
    if (err) {
      console.error(err);
      res.status(500).send("Ошибка при регистрации");
    } else {
      res.status(200).send("Регистрация успешна!");
      console.log(`[БД] Зарегистрирован новый юзер: ${name}`);
    }
  });
  stmt.finalize();
});

// Логин
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  db.get("SELECT * FROM users WHERE name = ?", [username], (err, user) => {
    if (err) {
      return res.status(500).json({ message: 'Ошибка сервера' });
    }
    if (!user) {
      return res.status(401).json({ message: 'Пользователь не найден' });
    }

    if (user.password === password) {
      res.status(200).json({ message: 'Успешный вход' });
    } else {
      res.status(401).json({ message: 'Неверный пароль' });
    }
  });
});

// Запуск сервера всегда в самом конце
const PORT = 5500;
app.listen(PORT, () => {
  console.log(`🚀 Сервер готов: http://localhost:${PORT}/`);
});