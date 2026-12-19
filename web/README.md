# Возражаю: фронтенд (Astro)

Статический сайт контура A (публичный, без персональных данных). Страницы собираются из JSON, который выгружает бэкенд
(`python manage.py export_static`). Интерактивные части — только конструктор письма (Preact-остров) и панель выбора
(нативный `<dialog>`), всё остальное обычный HTML.

> Важно: код написан без возможности запустить сборку (у автора не было доступа к интернету). Первый запуск и исправление
> ошибок — на вас. Версии пакетов в `package.json` проверьте при установке.

## Запуск
```bash
export ASTRO_TELEMETRY_DISABLED=1   # отключаем телеметрию: она отправляет данные на зарубежный сервер
npm install
cp .env.example .env                # PUBLIC_API_URL: адрес API бэкенда (пусто = кнопка «Присоединиться» скрыта)
npm run dev                         # http://localhost:4321
npm run build                       # статика в dist/
```
Требуется Node 20+. Закоммитьте `package-lock.json`. Перед релизом: `npm audit`.

The site is static and does not read the backend database at request time. After changing editorial data, run
`make export` from the backend repository, then run `npm run sync-content` here. The sync command copies only published
acts and the generated registry rating from `vozrazhayu-backend/export/`; drafts are intentionally excluded. Set
`BACKEND_EXPORT_DIR` if the backend export directory is elsewhere. The acts content directory is generated and will be
replaced by the exported published set, including an empty set.

## Структура
```
src/content.config.ts     схема данных актов = контракт с бэкендом
src/content/acts/*.json   акты (ПРИМЕРЫ: заменить выгрузкой бэкенда)
src/data/rating.json      рейтинг реестра (ПРИМЕР с условными данными: demo: true)
src/layouts/BaseLayout    общий каркас
src/components/           Header, Footer, StageTimeline, Fines, BeforeAfter, RolesTabs, ObjectDialog, Constructor.tsx
src/pages/index           каталог
src/pages/acts/[slug]     карточка акта (обсуждается / принят)
src/pages/acts/[slug]/letter   конструктор письма (только для обсуждаемых)
src/pages/sent, registry, about, disclaimer
src/styles/tokens.css     цвета, отступы, радиусы (светлая и тёмная тема)
deploy/Caddyfile.example  заголовки безопасности и CSP
```

## Принципы
- Никаких внешних запросов в браузере: шрифт Onest ставится из npm (`@fontsource-variable/onest`) и отдаётся с вашего сервера.
- Письмо собирается в браузере и никуда не отправляется. Единственный запрос к API: `POST /acts/<slug>/join/` по кнопке «Присоединиться».
- Для принятых актов нет кнопки «Возражаю» и нет страницы `/letter`.
- Не обещаем результат и не оцениваем акты: тексты проверяет юрист.

## Что осталось сделать
1. Выгрузить реальные акты из бэкенда в `src/content/acts/` и удалить примеры.
2. Добавить в бэкенд поле `stage_step` (этап ленты), сейчас по умолчанию «Поправки».
3. Поле «рекомендуемые аргументы для роли» (в прототипе роль предвыбирала аргументы).
4. Реальный рейтинг ОРВ вместо `rating.json`; адрес Telegram в `src/config.ts`.
5. Тексты `/disclaimer` и дисклеймера в карточках утверждает юрист.
6. Мобильная проверка (360, 390, 768), тесты (Playwright), проверка CSP на реальной сборке.
7. Страница «Что мы храним» отдельная и политика обработки данных (когда появится форма с email).
