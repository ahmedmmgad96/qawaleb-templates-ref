<div align="center">

**English** · [Русский](README.ru.md)

<br>

<h1>Mytishchi Car Wash</h1>

### Responsive website for a 24/7 car wash and tyre service

Static HTML · GitHub Pages · No build step

[![HTML5](https://img.shields.io/badge/HTML5-static-E34F26?style=flat-square&logo=html5&logoColor=white)](https://developer.mozilla.org/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-responsive-1572B6?style=flat-square&logo=css3&logoColor=white)](https://developer.mozilla.org/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=111111)](https://developer.mozilla.org/docs/Web/JavaScript)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

[**Live demo**](https://shakke66.github.io/mytishchi-car-wash/) · [**Quick start**](#quick-start) · [**Issues**](https://github.com/shakke66/mytishchi-car-wash/issues)

</div>

<br>

## Why Mytishchi Car Wash

- **Built around real service decisions** — prices, opening hours, phone actions and directions are available without a registration flow.
- **Complete price catalogue** — six service groups preserve 92 price rows for passenger cars, trucks, buses and special-purpose vehicles.
- **Dedicated fleet page** — corporate customers get contract terms, a five-step process and direct phone or email actions.
- **Responsive from 360 px** — layouts, navigation and fixed mobile actions are designed for narrow screens without horizontal overflow.
- **Accessible interactions** — native `details` and `dialog`, visible keyboard focus, 44 px touch targets, reduced-motion support and keyboard lightbox navigation.
- **Zero runtime dependencies** — the site is plain HTML, CSS and JavaScript and deploys directly from the repository root.

> [!NOTE]
> The customer-facing website is in Russian because it serves a local business in Mytishchi.

## Screenshot

<div align="center">
<img src="assets/site-preview.jpg" alt="Mytishchi Car Wash home page" width="720">
</div>

<div align="center">
<sub>Real desktop render of the responsive home page.</sub>
</div>

## Quick start

No build or dependency installation is required. Serve the repository with any static HTTP server:

```bash
git clone https://github.com/shakke66/mytishchi-car-wash.git
cd mytishchi-car-wash
python -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173/`.

Optional verification with Node.js 18+:

```bash
node --check script.js
node --test tests/site.test.mjs
```

## Deployment

GitHub Pages serves the static tree directly from `main:/`. The deployment has no generated artifacts, package manager or CI build step.

## Community and support

- [Issues](https://github.com/shakke66/mytishchi-car-wash/issues) — bug reports and suggestions

---

<div align="center">
<sub>MIT licensed. Built by <a href="https://github.com/shakke66">shakke66</a>.</sub>
</div>
