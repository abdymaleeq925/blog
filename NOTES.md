# NOTES

## 2026-12-01 — аудит проекта (ветка fix/audit)
- Фронтенд переведён с CRA на Vite 8 (точка входа — `src/main.jsx`, нужен Node >= 22.12). Добавлены ESLint 9 и Vitest. React Router обновлён до v7. Удалены `build/`, лишние `.css`/`.css.map` и тяжёлые png (часть картинок теперь в webp).
- Бэкенд разделён на `app.js` (createApp) и `index.js` (только подключение к БД и запуск). Переменные окружения проверяются при старте в `config/env.js`, есть `.env.example`. Добавлены helmet и express-rate-limit, `bcrypt` заменён на `bcryptjs`, multer обновлён до v2. Тесты на `node --test` + supertest + mongodb-memory-server.
- Причина пропадающих картинок: на Render файлы в `uploads/` стирались. Теперь картинки хранятся в MongoDB (модель `Image`) и отдаются через `GET /uploads/:id`. Старые имена файлов по-прежнему ищутся на диске. Папка `uploads/` убрана из git.
