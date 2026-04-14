const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const app = express();

app.use(express.json()); // Чтобы сервер понимал JSON-данные
app.use(express.static('.')); // Чтобы сервер видел твой index.html

// Открываем файл базы (если его нет, он создастся автоматически)
const db = new sqlite3.Database('./test.db');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
  )`);

  // Маршрут для сохранения ника
  app.post('/add-user', (req, res) => {
    const { name } = req.body;
    const stmt = db.prepare("INSERT INTO users (name) VALUES (?)");

    stmt.run(name, function (err) {
      if (err) {
        res.status(500).send("Ошибка базы данных");
      } else {
        res.status(200).send("Успешно!");
        console.log(`Добавлен: ${name}`);
      }
    });
    stmt.finalize();
  });

  app.listen(3000, () => {
    console.log('Сервер запущен: http://localhost:3000');
  });

});