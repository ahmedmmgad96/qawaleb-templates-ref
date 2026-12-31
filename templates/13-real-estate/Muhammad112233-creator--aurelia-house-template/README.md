<div align="center">
# Aurelia House — Real-Estate Landing Template

A dark, cinematic single-page template for premium residential projects, boutique
hotels and private clubs. Pure HTML/CSS/JS — **no frameworks, no build step** —
drop it on any static host and it just works.

![Preview](assets/img/hero.jpg)

</div>

---

## What's inside

| Piece          | Details                                                                   |
| -------------- | ------------------------------------------------------------------------- |
| Preloader      | Serif wordmark, live counter, curtain lift                                |
| Custom cursor  | Dot + drifting ring, contextual labels (View / Drag / Play)               |
| Hero           | Sticky poster, parallax cloud light, Ken Burns zoom, ghost outline words  |
| Scroll system  | Line-mask title reveals, image curtain reveals, soft parallax             |
| Location       | Card grid with hover zoom + hand-drawn SVG district map with pulsing pins |
| Statement      | Sticky typography block + infinite marquee                                |
| Architecture   | Material swatches painted in pure CSS (stone / brass / glass / crystal)   |
| Gallery        | 6-tile mosaic → fullscreen modal slider with arrows + keyboard nav        |
| Daily schedule | Timed crossfade slider (06:30 → 22:00), auto-plays until touched          |
| Advantages     | Fanned card deck — drag, swipe or arrow through 5 cards                   |
| Fitness        | Alternating sticky image rows                                             |
| Infrastructure | Horizontal drag slider with thumb bar + fraction counter                  |
| Residences     | 6 SVG floor plans with tabbed specs (studios → penthouse)                 |
| Penthouses     | Stat blocks, full-bleed posters sliding under rounded sheets              |
| Contact        | Floating-label form with success state (front-end demo)                   |
| Extras         | Fullscreen menu, offers modal, video modal, cookie bar, rotate-phone note |

**Typography** — Cormorant Garamond (display serif) + Manrope (UI sans),
self-hosted in `assets/fonts/` so the site renders identically offline.

**Palette**

```
--bg    #0b0a08   near-black, warm
--ink   #ece5d6   ivory
--gold  #c8a15f   champagne
--gold2 #e6c88a   highlight
```

## File map

```
aurelia-house/
├── index.html            # the entire page — semantics first, one file
├── assets/
│   ├── css/style.css     # design tokens + every section, commented
│   ├── js/main.js        # single vanilla file, one IIFE per module
│   ├── fonts/            # self-hosted woff2 + fonts.css
│   ├── img/              # generated photography (jpg)
│   └── video/            # drop aurelia-film.mp4 here (see README inside)
├── README.md             # this file
├── PUBLISHING.md         # drag-and-drop GitHub Pages guide
├── .gitignore
└── LICENSE               # MIT
```

## Customise in 4 steps

1. **Text** — everything lives in `index.html`. Search for a headline, retype it.
2. **Colours & radii** — edit the tokens at the top of `assets/css/style.css`.
3. **Photos** — replace files in `assets/img/` keeping the same names and
   everything keeps working. Aim for ≥1600 px wide, dark grade.
4. **Video** — add `assets/video/aurelia-film.mp4`; the _About the project_
   modal picks it up automatically (a graceful notice shows until you do).

The tour form is a front-end demo — wire the `submit` handler in
`assets/js/main.js` (section 14) to your CRM endpoint.

## Accessibility & performance

- Semantic landmarks, skip link, aria on every control
- `prefers-reduced-motion` disables the choreography
- Lazy-loaded imagery, `fetchpriority` on the hero only
- Zero runtime dependencies, zero external requests

## License

MIT — see `LICENSE`. Replace the fictional brand, phone numbers and copy with
your own before going live.

<div align="center">
⭐ If this template is useful, please leave a star! ⭐
</div>
