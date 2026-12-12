# shinny-dvor

## Сборка сайта и блога

Сайт и блог используют серверный рендеринг по запросу. Сборка образов не должна
зависеть от доступности WordPress: layouts задают штатный для Next.js 14
`dynamic = 'force-dynamic'`, а динамические маршруты не перечисляют записи CMS
через `generateStaticParams` во время сборки.

Адрес `https://wp.shdvor.pro/graphql`, запросы данных, URL страниц и metadata
сохраняются. В работающем приложении WordPress остаётся обязательной
зависимостью: успешная сборка образа не подтверждает исправность GraphQL и не
заменяет проверку страниц с реальным содержимым. Ошибки CMS не подменяются
пустыми или вымышленными данными.

## Публикация ARM64

Workflow `Release ARM64` собирает сайт, блог и `prices` штатным Pack на
`ubuntu-24.04-arm` и публикует их в GHCR с тегами `<commit-sha>-arm64` и
`arm64`. Он запускается при изменении исходников в master либо вручную.
Обычная AMD64-публикация и её теги сохраняются. Для размещения следует
проверить архитектуру опубликованного образа и закрепить его digest.

## GlitchTip

Сайт, блог и обработчик цен читают `SENTRY_DSN`, `SENTRY_ENVIRONMENT`
и `SENTRY_RELEASE` при запуске или серверном рендеринге. Для сайта и блога
используется только публичный DSN проекта без пароля: параметры передаются
в браузер. Токен управления проектом для этого не нужен. При отсутствии DSN
отправка отключена.

Метка `component` различает `site`, `blog` и `prices`. Для сбоя генерации
цен метка `feed` указывает на `2gis` или `yandex`. После отправки сообщения
обработчик повторно выбрасывает исходную ошибку. Для проверки используйте
тестовый проект и убедитесь, что у всех трёх событий указаны версия и среда.

[//]: # 'VERSIONS'

<img src="https://img.shields.io/static/v1?style=for-the-badge&label=%40atls%2Fcode-service&message=0.0.16&labelColor=ECEEF5&color=D7DCEB"> <img src="https://img.shields.io/static/v1?style=for-the-badge&label=%40atls-ui-generators%2Fbutton&message=0.0.10&labelColor=097CEB&color=0B6DCC"> <img src="https://img.shields.io/static/v1?style=for-the-badge&label=%40atls-ui-generators%2Ficons&message=0.0.2&labelColor=097CEB&color=0B6DCC">

[//]: # 'VERSIONS'
