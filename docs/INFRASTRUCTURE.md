# GitHub и Oracle: подготовка инфраструктуры

## Исторический контекст подготовки репозитория

Исходный код и CI размещаются в существующем репозитории
[FazuzuDE/CRESUM](https://github.com/FazuzuDE/CRESUM). На момент подключения он
публичный; изменение видимости не выполнялось.
Oracle Always Free — имеющийся у владельца сервер, ранее рассматривавшийся для
будущего backend. Утверждённое направление Account & Cloud Sync v1 теперь —
Supabase/Postgres; решение о каком-либо использовании Oracle принимается
отдельно. Мобильное приложение остаётся Expo/React Native.

На этом этапе добавлен CI для мобильного приложения. Созданы `develop` и
`feature/github-foundation`, открыт [PR №1](https://github.com/FazuzuDE/CRESUM/pull/1).
[Первый CI](https://github.com/FazuzuDE/CRESUM/actions/runs/35393598107) прошёл
успешно, включая iOS/Android JS export. PR пока не слит; `main` и `develop`
сохраняют исходное содержимое до merge. Доступ к серверу и deployment пока не
настроены. Backend-кода в проекте пока нет.

Прежнее предложение PostgreSQL + API + HTTPS proxy на Oracle ниже сохраняется
как исторический план инвентаризации, а не как утверждённая реализация
Account & Cloud Sync. Целевая архитектура этого направления описана в
`PRODUCT.md` и `ROADMAP.md`; Supabase пока не внедрён и не развёрнут.

## GitHub workflow

- `main` — стабильное состояние; выпуск после успешных проверок.
- `develop` — интеграционная ветка для следующего релиза.
- `feature/<task-id>-<description>` — отдельная задача, pull request в `develop`.
- Релизный pull request: `develop` → `main`.

Репозиторий приватный. Ветка по умолчанию в GitHub — `main`, рабочая ветка —
`develop`. Workflow `ci.yml` в `develop` запускает `Quality checks` на
GitHub-hosted Linux. Проверка выполняет `npm ci`, `npm run check` и экспорт
бандлов Expo для iOS и Android. `Database contracts` использует контейнер
PostgreSQL на GitHub-hosted Linux. Проверка iOS-фотодневника использует
отдельный workflow с macOS и Xcode. Экспорт Expo проверяет JS-бандлы.

Проверка настроек 03.12.2026 показала, что запуск workflows из fork PR выключен.
В интерфейсе GitHub отсутствовали активные branch rulesets и классические
правила защиты веток. Проверки CI служат критерием интеграции проекта.
Их принудительное применение GitHub зависит от настроек защиты репозитория.

## Пилот Oracle ARM64

Runner `cresum-oracle-arm64` зарегистрирован для `FazuzuDE/CRESUM` с метками
`self-hosted`, `Linux`, `ARM64`, `cresum-ci`. В GitHub 03.12.2026 подтверждены
архитектура и статус `Idle`. Перед checkout пилот проверяет, что job получил
именно этот Runner, процесс запущен от `cresum-ci` и его эффективные лимиты
cgroup v2 не превышают 150% CPU и 6 ГиБ RAM. Он также проверяет отсутствие
привилегированных групп, записи в системный Docker socket и неинтерактивного
sudo. Проверки читают состояние. Runner, сервер и лимиты остаются под
управлением владельца.

GitHub регистрирует `workflow_dispatch` из ветки по умолчанию. Файл
`.github/workflows/oracle-runner-smoke.yml` регистрируется через
[PR №443 в `main`](https://github.com/FazuzuDE/CRESUM/pull/443). Workflow
принимает ручной запуск владельца из `main` и проверяет
фиксированный коммит `develop` `4ef5cf965847497667c7e665101bb0c890a35de8`.
Это состояние после PR №442, которое прошло
[GitHub-hosted CI](https://github.com/FazuzuDE/CRESUM/actions/runs/47177377429).
Два используемых Actions закреплены по SHA. Job использует `contents: read`,
отдельный временный npm-кэш, обходит общий кэш Actions и очищает свой кэш
после прогона. Checkout не оставляет токен в каталоге проекта.

Перед запуском проверьте, что права создавать и менять workflows и запускать
их есть только у доверенных пользователей и приложений. Настройки доступа к
репозиторию требуют подтверждения владельца в GitHub. Метки Runner выбирают
машину для job. Они не ограничивают, какие другие workflows репозитория могут
её выбрать. При наличии недоверенных авторов используйте изоляцию с внешним
ограничением по workflow и ref, например runner group организации с разрешением
на выбранный workflow, или отдельный приватный репозиторий CI с доверенными
авторами. См. [рекомендации GitHub для self-hosted runners](https://docs.github.com/en/actions/reference/security/secure-use#hardening-for-self-hosted-runners).

После регистрации workflow в `main` откройте Actions → **Oracle ARM64 CI
pilot** → **Run workflow** и выберите `main`. В отчёте зафиксируйте ссылку
на прогон, фактические Node/npm, лимиты, результаты `npm ci`, TypeScript,
ESLint, Jest и Expo export для обеих платформ, а также длительность job.
Подготовка пилота и его статическая проверка не заменяют запуск на Oracle.

Только после успешного прогона и проверки доступа подготовьте отдельный PR
в `develop` для Oracle-прогонов `Quality checks` на доверенном интегрированном
коде. PR-проверки, которые анализируют ещё не интегрированные изменения,
выполняются на GitHub-hosted Runner. `Database contracts` и macOS/Xcode
сохраняют свои текущие Runner. Для отката верните `Quality checks` на
`ubuntu-latest`.

## Что нужно для подключения

1. Авторизованный GitHub CLI либо браузерная сессия для `FazuzuDE/CRESUM`.
2. SSH alias либо адрес Oracle, SSH user и путь к существующему локальному ключу.
   Ключ и пароли не нужно копировать в чат или репозиторий.
3. API-домен, если он уже есть. При отсутствии домена решение по HTTPS принимается
   после инвентаризации сервера.

## Исторический план: Oracle staging (не этап Account & Sync v1)

Сначала провести read-only инвентаризацию: ОС, CPU architecture, RAM, свободный
диск, существующие Docker workloads, занятые порты, firewall и текущие сервисы.
Не предполагать конкретную конфигурацию Always Free и не менять уже работающие
проекты без проверки.

Затем подготовить отдельный каталог/Compose project для CRESUM:

1. PostgreSQL с постоянным volume и доступом только во внутренней сети.
2. API с health/readiness endpoint, миграциями и серверной проверкой владельца
   каждой записи. Собственный API требует полноценного решения Auth — название
   «RLS-подобная авторизация» само по себе защиту не реализует.
3. HTTPS proxy, учитывающий существующую конфигурацию и подтверждённый домен.
4. Отдельную backup-копию вне диска VM и проверенное восстановление.
5. GitHub environment `staging` с минимальными полномочиями для deployment.

Deployment должен использовать конкретный успешно проверенный commit/image,
проверять SSH host key, выполнять health check и иметь возврат к предыдущему
образу. Миграции данных требуют отдельного плана совместимости. Не публиковать
PostgreSQL в интернет и не использовать `StrictHostKeyChecking=no`.

`main` → production и `develop` → staging — будущие маршруты deployment,
а не уже действующая автоматизация. Размещение двух сред на одной VM оценивается
по фактическим ресурсам; отдельные БД и секреты обязательны при таком варианте.

## Секреты

`.env.example` содержит только пример публичного URL будущего API.
Все `EXPO_PUBLIC_*` значения доступны пользователю внутри мобильной сборки.
DB credentials, signing keys и SSH private keys хранятся на сервере или в
предназначенных для них секретах CI, а не в мобильном приложении.

## Ограничения стартовой версии

Проект пока остаётся на Expo SDK 53. Проверка `npm audit` после установки
совместимых зависимостей обнаружила 18 затронутых пакетов (7 high, 11 moderate).
Предлагаемые npm исправления включают major upgrade Expo/React Native; их нужно
проводить отдельной задачей с проверкой на устройствах перед публичным релизом.
Успешный CI не означает, что audit уже чистый. Несколько затронутых пакетов могут
относиться к одной цепочке зависимостей.

`query-string@7` объявлен явно: код Expo Router 5.1.11 импортирует его, но не
объявляет в собственных dependencies. Экспорт обнаружил эту проблему после
установки текущего дерева React Navigation. Lockfile и export check фиксируют
воспроизводимый вариант до обновления SDK.

## Источники

- [Node.js CI в GitHub Actions](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs)
- [ESLint и Prettier в Expo](https://docs.expo.dev/guides/using-eslint/)
- [Jest в Expo](https://docs.expo.dev/develop/unit-testing/)
