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
`develop`. Workflow `ci.yml` выполняет `npm ci`, `npm run check` и
полный экспорт бандлов Expo для iOS и Android и проверяет контракты PostgreSQL.
Проверка iOS-фотодневника использует отдельный workflow с macOS и Xcode.

Проверка настроек 03.12.2026 показала, что запуск workflows из fork PR выключен.
В интерфейсе GitHub отсутствовали активные branch rulesets и классические
правила защиты веток. Проверки CI служат критерием интеграции проекта.
Их принудительное применение GitHub зависит от настроек защиты репозитория.

## Пилот Oracle ARM64

Runner `cresum-oracle-arm64` зарегистрирован для `FazuzuDE/CRESUM` с метками
`self-hosted`, `Linux`, `ARM64`, `cresum-ci`. В GitHub 03.12.2026 подтверждены
архитектура и статус `Idle`. Перед checkout задания Oracle проверяют имя
Runner, пользователя `cresum-ci`, привилегированные группы, запись в системный
Docker socket и неинтерактивный sudo. Проверки читают состояние. Runner,
сервер и лимиты остаются под управлением владельца.

Действующий профиль cgroup v2 подтверждён владельцем 05.12.2026.

| Параметр systemd | Значение | Контроль cgroup v2 |
| ---------------- | -------- | ------------------ |
| `CPUQuota`       | `200%`   | `cpu.max`          |
| `MemoryHigh`     | `8G`     | `memory.high`      |
| `MemoryMax`      | `9G`     | `memory.max`       |
| `CPUWeight`      | `50`     | `cpu.weight`       |

CI сверяет значения сервиса и эффективные унаследованные лимиты CPU и RAM.
Вес CPU читается из cgroup сервиса. `MemoryHigh` задаёт порог вытеснения
памяти, `MemoryMax` задаёт жёсткий предел. Пилот от 03.12.2026 проверял
предыдущий профиль с 150% CPU и 6 ГиБ RAM.

GitHub регистрирует `workflow_dispatch` из ветки по умолчанию. Файл
`.github/workflows/oracle-runner-smoke.yml` зарегистрирован через
[PR №443 в `main`](https://github.com/FazuzuDE/CRESUM/pull/443). Workflow
принимает ручной запуск владельца из `main` и проверяет
фиксированный коммит `develop` `4ef5cf965847497667c7e665101bb0c890a35de8`.
Это состояние после PR №442, которое прошло
[GitHub-hosted CI](https://github.com/FazuzuDE/CRESUM/actions/runs/47177377429).
Два используемых Actions закреплены по SHA. Job использует `contents: read`,
отдельный временный npm-кэш, обходит общий кэш Actions и очищает свой кэш
после прогона. Checkout не оставляет токен в каталоге проекта.

Владелец подтвердил, что права записи в репозиторий есть только у доверенных
пользователей и приложений. При изменении доступа заново проверьте, кто может
создавать, менять и запускать workflows. Метки Runner выбирают
машину для job. Они не ограничивают, какие другие workflows репозитория могут
её выбрать. При наличии недоверенных авторов используйте изоляцию с внешним
ограничением по workflow и ref, например runner group организации с разрешением
на выбранный workflow, или отдельный приватный репозиторий CI с доверенными
авторами. См. [рекомендации GitHub для self-hosted runners](https://docs.github.com/en/actions/reference/security/secure-use#hardening-for-self-hosted-runners).

Ручной workflow в `main` фиксирует условия исходного пилота.
Новый профиль проверяют задания обычного CI на доверенных push в `develop`.

[Первый прогон на Oracle](https://github.com/FazuzuDE/CRESUM/actions/runs/47205683213)
длился 19 мин 42 с. Подтверждены лимиты 150% CPU и 6 ГиБ RAM, Node.js
22.16.0 ARM64 и npm 10.9.2. Прошли `npm ci` и `npm run check`, включая
TypeScript, ESLint, проверки формата, локализации и Expo-конфигурации,
а также 2 795 тестов Jest в 206 наборах. Expo-экспорт обеих платформ
остановился при запуске `hermesc`. Пакет `hermes-compiler@260318099.0.5`
содержит статически скомпилированный Linux-бинарник x86-64.
См. [запрос на поддержку Linux ARM64 в Hermes](https://github.com/facebook/hermes/issues/2194).

[PR №445](https://github.com/FazuzuDE/CRESUM/pull/445) добавил QEMU в
пользовательском режиме. Временная копия QEMU из подписанного архива Ubuntu
запускает тот же `hermesc` из lockfile под `cresum-ci` и удаляется после
шага.

[Второй прогон на Oracle](https://github.com/FazuzuDE/CRESUM/actions/runs/47210812240)
успешно завершился примерно за 19 мин 41 с. Прошли `npm ci`, все 2 795
тестов в 206 наборах и полный Expo-экспорт. Job подтвердил наличие непустых
файлов Hermes bytecode для iOS и Android. Имена обоих файлов совпали с
выводом GitHub-hosted экспорта на том же коммите. Сопоставимый GitHub-hosted
job занял около 8 мин 35 с. Это замер одного успешного прогона на каждой
платформе. [PR №446](https://github.com/FazuzuDE/CRESUM/pull/446) остаётся
черновиком. Серия сравнительных запусков не входит в перенос.

## Перенос Quality checks

Oracle принимает `Quality checks` только по событию
`push` в `refs/heads/develop` приватного `FazuzuDE/CRESUM`, когда исходный
запуск и повторный запуск выполняет владелец. Oracle проверяет SHA этого
события. Перед установкой зависимостей job проверяет Runner, лимиты и Node/npm.
PR, ручные запуски обычного CI, остальные ветки и события обслуживает
GitHub-hosted Runner. Имя и ID `Quality checks`, команды проверки и
отдельный workflow macOS/Xcode сохраняются. Таймаут push в `develop`
составляет 45 минут, на остальных событиях действует 25 минут.

`scripts/ci-oracle-expo-export.sh` использует проверенный на Oracle rootless
QEMU из подписанного архива Ubuntu. Скрипт выполняет штатный `npm run export:check`
и проверяет наличие Hermes bytecode обеих платформ.

Во время установки npm, тестов и экспорта Oracle проверяет статус Expo Preview
по `http://127.0.0.1:8081/status` примерно каждые пять секунд. Сводка job
содержит число успешных ответов, максимальную задержку и выборочный пик RAM
Runner. Проверка покрывает локальный Metro на сервере. Доступ с телефона
зависит также от сети и устройства.

Первый [запуск в `develop` после PR №447](https://github.com/FazuzuDE/CRESUM/actions/runs/47568641903)
показывает имя Runner, лимиты, итог экспорта и сводку Expo Preview.
Для временного возврата обоих jobs на GitHub-hosted замените выражение выбора
в `jobs.quality.runs-on` на `runs-on: &trusted-oracle-or-hosted ubuntu-latest`.
Для возврата только PostgreSQL укажите `runs-on: ubuntu-latest` в
`jobs.database`. После отката отмените оставшиеся Oracle jobs и проверьте
новый прогон в Actions.

## Database contracts

`Database contracts` использует то же правило выбора Runner. В обоих
окружениях `scripts/ci-database-contracts.sh` распаковывает пакеты PostgreSQL
17 из подписанных репозиториев PostgreSQL и Ubuntu в каталог текущего job.
В job Oracle кластер запускает `cresum-ci` в пределах действующих лимитов.
PostgreSQL принимает подключения через приватный Unix-сокет с peer-аутентификацией.
Скрипт загружает прежние миграции и SQL-проверки с `ON_ERROR_STOP`, затем
останавливает кластер и очищает временные файлы. Сводка Oracle включает пробы
Expo Preview во время этого job. Системный Docker в CI PostgreSQL не используется.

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

## Исторические ограничения стартовой версии

Стартовая версия использовала Expo SDK 53. Проверка `npm audit` того
дерева зависимостей обнаружила 18 затронутых пакетов (7 high, 11 moderate).
Предложенные тогда исправления включали major upgrade Expo/React Native.

В стартовой версии `query-string@7` объявили явно из-за импорта в Expo Router
5.1.11. Проблему выявил экспорт после установки тогдашней версии React Navigation.

## Источники

- [Node.js CI в GitHub Actions](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs)
- [ESLint и Prettier в Expo](https://docs.expo.dev/guides/using-eslint/)
- [Jest в Expo](https://docs.expo.dev/develop/unit-testing/)
