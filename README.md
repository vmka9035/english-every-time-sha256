# EnglishEveryTime

Ненавязчивая практика английских слов в открытой вкладке браузера. Приложение показывает одну карточку со словом, транскрипцией, примером и переводом, а затем прячет её до следующего интервала.

Живая версия: https://vmka9035.github.io/english-every-time/

## Что умеет

- Интервал 15, 30 или 60 минут со случайным разбросом ±20 %.
- Пауза и продолжение показа.
- Тихие часы с переносом показа на утро.
- Кнопки «Знаю» (исключает слово из ротации) и «Дальше» (сразу показывает другое слово).
- История показов без частых повторов и список известных слов с возвратом в ротацию.
- Светлая и тёмная тема по системной настройке, адаптивная вёрстка.
- Все данные хранятся только в `localStorage` браузера: `eet.settings.v1` и `eet.progress.v1`.

Сервера, аккаунтов и синхронизации нет.

## Требования

- Node.js 22 или новее.
- npm 10 или новее.

## Команды

```bash
npm install        # установить зависимости
npm run dev        # запустить dev-сервер на http://localhost:5173
npm test           # прогнать тесты
npm run build      # проверить колоду, типы и собрать production-билд в dist/
npm run preview    # открыть собранный билд локально
npm run validate:deck  # проверить src/data/deck.json
```

`npm run build` выполняет `validate:deck`, затем `tsc --noEmit` и `vite build`. Битая колода или ошибка типов роняют сборку.

## Колода

Слова лежат в `src/data/deck.json` (211 записей, уровни A2–B2). Правила контента и схема полей описаны в [`src/data/README.md`](src/data/README.md).

Чтобы добавить слово, допишите объект в массив:

```json
{
  "id": "resilient",
  "term": "resilient",
  "transcription": "/rɪˈzɪliənt/",
  "translation": "устойчивый",
  "example": "Children are often more resilient than adults.",
  "level": "B2"
}
```

- `id` должен быть уникальным и не меняться: прогресс хранится по `id`.
- `transcription` можно опустить.
- После правки запустите `npm run validate:deck`.

## Деплой

Билд статический: достаточно выложить содержимое `dist/` на любой статический хостинг.

### GitHub Pages

В репозитории есть workflow `.github/workflows/deploy.yml`. В настройках репозитория выберите **Settings → Pages → Build and deployment → Source: GitHub Actions**, затем отправьте изменения в ветку `main`.

Vite собирает ассеты с относительными путями, поэтому билд работает и в корне домена, и в подпапке проекта.

### Другой хостинг

Загрузите содержимое `dist/` любым удобным способом. Серверная часть и переменные окружения не нужны.

## Структура

```
src/
  components/     карточка слова и панель настроек
  data/           колода и правила контента
  hooks/          связка планировщика с React
  lib/            выбор слова, таймеры, хранение, состояние
  App.tsx         сборка экрана
scripts/          валидация колоды
openspec/         спецификация и задачи change `mvp-word-card`
```

## Документация

Поведение и решения зафиксированы в OpenSpec:

- `openspec/changes/mvp-word-card/proposal.md`
- `openspec/changes/mvp-word-card/specs/word-card/spec.md`
- `openspec/changes/mvp-word-card/design.md`
- `openspec/changes/mvp-word-card/tasks.md`
