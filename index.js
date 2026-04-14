const sqlite3 = require('sqlite3').verbose();

// Открываем файл базы (если его нет, он создастся автоматически)
const db = new sqlite3.Database('./test.db');

db.serialize(() => {
  // 1. ПЕРВЫМ ДЕЛОМ: Создаем таблицу, если её еще нет
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
  )`);

  console.log("Таблица проверена/создана.");

  // 2. ВТОРЫМ ДЕЛОМ: Вставляем данные
  const stmt = db.prepare("INSERT INTO users (name) VALUES (?)");
  stmt.run("Nadia");
  stmt.finalize();

  console.log("Данные добавлены.");

  // 3. ТРЕТЬИМ ДЕЛОМ: Читаем, что получилось
  db.each("SELECT id, name FROM users", (err, row) => {
    if (err) {
      console.error(err.message);
    }
    console.log(`В базе найден юзер: ID ${row.id}, Имя: ${row.name}`);
  });
});

// Закрываем соединение в самом конце
db.close();