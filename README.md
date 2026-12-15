# STREET CHAOS

[Играть](https://tunatiuzandango-del.github.io/street-chaos/)

Статическая браузерная игра, без зависимостей и сборки. Локальный запуск: `python -m http.server 8000`, затем http://localhost:8000. Тест: `node tests/regression.cjs` (Node.js 18+).

## Структура
- `js/state.js` — общее состояние и Canvas
- `js/config.js` — настройки
- `assets/loader.js` — загрузка оригинальных изображений
- `js/audio.js` — звук
- `js/characters.js` — герои и пропорции
- `js/world.js` — город и фон
- `js/animations.js` — анимации и комбо
- `js/enemies.js` — противники
- `js/vehicles.js` — машины
- `js/combat.js` — бой
- `js/controls.js` — управление
- `js/intro.js` — вступительная заставка на движке игры
- `js/cutscene.js` — финальная заставка на движке игры
- `js/game.js` — цикл, HUD, меню
- assets/heroes/ и assets/enemies/ — PNG/WebP.
- assets/manifest.json — контрольные Git SHA-1 оригинальных изображений.
- GAME_SPEC.md — механики; AGENTS.md — правила; CHANGELOG.md — история.

Классические скрипты подключаются в указанном порядке, с общим состоянием.
