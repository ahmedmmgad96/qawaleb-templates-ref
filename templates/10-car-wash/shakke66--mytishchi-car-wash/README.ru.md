<div align="center">

[English](README.md) · **Русский**

<br>

<h1>Автомойка в Мытищах</h1>

### Адаптивный сайт круглосуточной автомойки и шиномонтажа

Статический HTML · GitHub Pages · Без этапа сборки

[![HTML5](https://img.shields.io/badge/HTML5-static-E34F26?style=flat-square&logo=html5&logoColor=white)](https://developer.mozilla.org/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-responsive-1572B6?style=flat-square&logo=css3&logoColor=white)](https://developer.mozilla.org/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=111111)](https://developer.mozilla.org/docs/Web/JavaScript)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

[**Открыть сайт**](https://shakke66.github.io/mytishchi-car-wash/) · [**Быстрый старт**](#быстрый-старт) · [**Issues**](https://github.com/shakke66/mytishchi-car-wash/issues)

</div>

<br>

## Почему этот проект

- **Сфокусирован на реальных сценариях** — цены, режим работы, звонок и маршрут доступны без регистрации и лишних форм.
- **Полный каталог цен** — шесть групп услуг сохраняют 92 строки прайса для легковых машин, грузовиков, автобусов и спецтехники.
- **Отдельная страница для автопарков** — условия договора, пятишаговый процесс и прямые действия через телефон или email.
- **Адаптивность от 360 px** — сетки, навигация и фиксированная мобильная панель работают без горизонтальной прокрутки.
- **Доступные интерактивные элементы** — нативные `details` и `dialog`, заметный keyboard focus, зоны нажатия 44 px, reduced motion и управление lightbox с клавиатуры.
- **Без runtime-зависимостей** — сайт состоит из HTML, CSS и JavaScript и публикуется прямо из корня репозитория.

## Скриншот

<div align="center">
<img src="assets/site-preview.jpg" alt="Главная страница автомойки в Мытищах" width="720">
</div>

<div align="center">
<sub>Реальный desktop-рендер адаптивной главной страницы.</sub>
</div>

## Быстрый старт

Сборка и установка зависимостей не требуются. Запустите любой статический HTTP-сервер:

```bash
git clone https://github.com/shakke66/mytishchi-car-wash.git
cd mytishchi-car-wash
python -m http.server 4173 --bind 127.0.0.1
```

Откройте `http://127.0.0.1:4173/`.

Дополнительная проверка через Node.js 18+:

```bash
node --check script.js
node --test tests/site.test.mjs
```

## Публикация

GitHub Pages раздаёт статические файлы прямо из `main:/`. У проекта нет генерируемых артефактов, пакетного менеджера или CI-сборки.

## Сообщество и поддержка

- [Issues](https://github.com/shakke66/mytishchi-car-wash/issues) — сообщения об ошибках и предложения

---

<div align="center">
<sub>Лицензия MIT. Автор — <a href="https://github.com/shakke66">shakke66</a>.</sub>
</div>
