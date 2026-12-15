# ESCAPE FROM POTUGNOLEND

[Играть — постоянная ссылка](https://tunatiuzandango-del.github.io/street-chaos/?v=03&utm_source=chatgpt.com)

В главном меню удерживайте ▲ и одновременно нажмите C (прыжок), чтобы посмотреть эпилог без прохождения игры.

Статическая браузерная игра, без зависимостей и сборки. Локальный запуск: `python -m http.server 8000`, затем http://localhost:8000. Тест: `node tests/regression.cjs` (Node.js 18+).

## Структура
- `js/state.js` — общее состояние и Canvas
- `js/config.js` — настройки
- `assets/loader.js` — загрузка оригинальных изображений
- `js/audio.js` — звук
- `js/characters.js` — герои и пропорции
- `js/world.js` — первый город и общий фон
- `js/lviv.js` — второй город, оригинальные декорации и сцена прибытия
- `js/forest.js` — третья карта, анимированное появление из кустов
- `js/finale.js` — финальный 43-секундный эпилог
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

Параметр `v=03` в постоянной ссылке не фиксирует версию. При открытии страницы выполняется проверка свежести HTML; при необходимости выполняется однократное обновление с обходом кеша. Исходный адрес восстанавливается автоматически. Если сети нет, используется уже доступная версия. Новые версии доступны после публикации GitHub Pages.

## Уровни
1. Кривой Рог — исходная карта.
2. Львов — открывается автоматически после финальной сцены первого уровня. По семь волн на город, выбранный герой и общий счёт сохраняются.

Архитектурные референсы (не копии фотографий): https://lia.lvivcenter.org/en/objects/railway-station/ ; https://spadshchyna.lviv.ua/en/objects/central-railway-station-building/ ; https://lviv.travel/en/news/sykhivskyi-rayon-administratyvna-mapa-lvova ; https://lia.lvivcenter.org/en/projects/pidzamche/spaces-places/ ; https://commons.wikimedia.org/wiki/Category:Horodotska_Street,_Lviv .

3. Лес — семь волн военных, без транспорта, переход после финала Львова; завершение игры в горах.
