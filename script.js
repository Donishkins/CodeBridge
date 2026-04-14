// --- РЕГИСТРАЦИЯ ---
const regForm = document.getElementById('userForm'); // Проверь этот ID в HTML!

if (regForm) {
    regForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const button = e.target.querySelector('button');
        const name = document.getElementById('username').value; // Проверь ID в HTML!
        const password = document.getElementById('password').value; // Проверь ID в HTML!

        // Визуальный эффект загрузки
        button.innerText = 'Connecting...';
        button.disabled = true;

        const passwordInput = document.getElementById('password');
        const regForm = document.getElementById('userForm');

        // Регулярное выражение
        const passRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

        regForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const password = passwordInput.value;

            if (!passRegex.test(password)) {
                alert("Пароль слишком слабый! Нужно: минимум 8 символов, латиница, 1 цифра и 1 спецсимвол.");
                return; // Останавливаем отправку
            }

            // Если проверка прошла, выполняем fetch...
        });

        try {
            const response = await fetch('/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, password })
            });

            if (response.ok) {
                alert("Аккаунт создан успешно!");
                e.target.reset();
                window.location.href = 'main.html';
                localStorage.setItem('username', username);
            } else {
                const errorText = await response.text();
                alert("Ошибка: " + errorText);
            }
        } catch (error) {
            console.error("Ошибка сети:", error);
            alert("Не удалось связаться с сервером");
        } finally {
            button.innerText = 'Initialize Account';
            button.disabled = false;
        }
    });
}

// --- ВХОД (ЛОГИН) ---
const loginForm = document.getElementById('loginForm');

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const username = e.target.username.value;
        const password = e.target.password.value;

        try {
            const response = await fetch('/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const result = await response.json();

            if (response.ok) {
                alert('Вход выполнен!');
                window.location.href = 'main.html';
                // window.location.href = '/dashboard'; // Раскомментируй, когда создашь страницу кабинета
            } else {
                alert(result.message);
            }
        } catch (error) {
            alert("Ошибка при входе");
        }
    });
}

const logoutBtn = document.getElementById('logoutBtn');

logoutBtn.addEventListener('click', () => {
    // 2. Переходим на страницу входа
    window.location.href = 'login.html'; 
});