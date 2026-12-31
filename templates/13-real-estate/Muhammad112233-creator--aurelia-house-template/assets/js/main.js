/* ==========================================================================
   AURELIA HOUSE — main.js
   Vanilla JS. No dependencies, no build step.
   Each module is an IIFE so the file reads top-to-bottom like a book.
   ========================================================================== */
"use strict";

const prefersReduced = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const isFinePointer = window.matchMedia(
  "(hover: hover) and (pointer: fine)",
).matches;
const lerp = (a, b, n) => a + (b - a) * n;
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/* --------------------------------------------------------------------------
   1. Preloader — counts up, lifts the curtain, starts the page
   -------------------------------------------------------------------------- */
(() => {
  const loader = document.getElementById("preloader");
  const count = document.getElementById("preloaderCount");
  const bar = document.getElementById("preloaderBar");

  let progress = 0,
    shown = 0;
  const KEY_ASSETS = ["assets/img/hero.jpg", "assets/img/lobby.jpg"];
  let loaded = 0;

  KEY_ASSETS.forEach((src) => {
    const img = new Image();
    img.onload = img.onerror = () => {
      loaded++;
      progress = Math.max(progress, (loaded / KEY_ASSETS.length) * 100);
    };
    img.src = src;
  });

  // never hold the visitor hostage: finish even if the network is shy
  const started = performance.now();
  const tick = () => {
    const elapsed = performance.now() - started;
    const timeFloor = clamp((elapsed / 1600) * 100, 0, 96); // graceful minimum playback
    const target =
      loaded === KEY_ASSETS.length
        ? Math.max(progress, timeFloor)
        : Math.min(progress, timeFloor);

    shown = lerp(shown, target, 0.14);
    count.textContent = Math.round(shown);
    bar.style.transform = `scaleX(${shown / 100})`;

    if (shown > 99.2 || elapsed > 5200) {
      count.textContent = 100;
      bar.style.transform = "scaleX(1)";
      finish();
      return;
    }
    requestAnimationFrame(tick);
  };

  const finish = () => {
    loader.classList.add("is-done");
    document.body.classList.remove("is-locked");
    document.body.classList.add("is-live");
    setTimeout(() => loader.remove(), 1600);
    // trigger everything waiting at the top of the page
    requestAnimationFrame(() => revealScan());
  };

  if (prefersReduced) {
    finish();
    return;
  }
  requestAnimationFrame(tick);
})();

/* --------------------------------------------------------------------------
   2. Custom cursor — dot follows instantly, ring drifts behind
   -------------------------------------------------------------------------- */
(() => {
  if (!isFinePointer) return;
  const dot = document.querySelector(".cursor-dot");
  const ring = document.querySelector(".cursor-ring");
  const label = ring.querySelector(".cursor-label");

  let mx = innerWidth / 2,
    my = innerHeight / 2,
    rx = mx,
    ry = my;

  addEventListener(
    "mousemove",
    (e) => {
      mx = e.clientX;
      my = e.clientY;
    },
    { passive: true },
  );
  addEventListener("mousedown", () => ring.classList.add("is-down"));
  addEventListener("mouseup", () => ring.classList.remove("is-down"));

  (function loop() {
    rx = lerp(rx, mx, 0.16);
    ry = lerp(ry, my, 0.16);
    dot.style.transform = `translate(${mx}px, ${my}px)`;
    ring.style.transform = `translate(${rx}px, ${ry}px) ${ring.classList.contains("is-down") ? "scale(.85)" : ""}`;
    requestAnimationFrame(loop);
  })();

  const HOVER = "a, button, [data-cursor], input, .map .pin";
  document.addEventListener("mouseover", (e) => {
    const t = e.target.closest(HOVER);
    const tagged = e.target.closest("[data-cursor]");
    ring.classList.toggle("is-hover", !!t && !tagged);
    if (tagged) {
      label.textContent = tagged.dataset.cursor;
      ring.classList.add("is-view");
      ring.classList.remove("is-hover");
    } else {
      ring.classList.remove("is-view");
    }
  });
})();

/* --------------------------------------------------------------------------
   3. Header — condenses on scroll, hides going down, returns going up
   -------------------------------------------------------------------------- */
(() => {
  const header = document.getElementById("header");
  let lastY = 0;

  addEventListener(
    "scroll",
    () => {
      const y = scrollY;
      header.classList.toggle("is-scrolled", y > 40);
      header.classList.toggle("is-hidden", y > 420 && y > lastY && !menuOpen());
      lastY = y;
    },
    { passive: true },
  );
})();

/* --------------------------------------------------------------------------
   4. Fullscreen menu
   -------------------------------------------------------------------------- */
const menuState = (() => {
  const menu = document.getElementById("menu");
  const burger = document.getElementById("burger");
  let open = false;

  const set = (v) => {
    open = v;
    menu.classList.toggle("is-open", v);
    burger.classList.toggle("is-open", v);
    burger.setAttribute("aria-expanded", String(v));
    menu.setAttribute("aria-hidden", String(!v));
    document.body.classList.toggle("is-locked", v);
  };

  burger.addEventListener("click", () => set(!open));
  menu
    .querySelectorAll("a")
    .forEach((a) => a.addEventListener("click", () => set(false)));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && open) set(false);
  });

  return { isOpen: () => open };
})();
const menuOpen = () => menuState.isOpen();

/* --------------------------------------------------------------------------
   5. Scroll reveals — one observer for everything
   -------------------------------------------------------------------------- */
let revealObserver = null;
const revealScan = () => {
  if (!revealObserver) return;
  document
    .querySelectorAll("[data-reveal], .media-frame, .rl")
    .forEach((el) => revealObserver.observe(el));
};
(() => {
  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        const delay = +el.dataset.delay || 0;
        if (
          el.classList.contains("media-frame") &&
          el.hasAttribute("data-instant")
        ) {
          el.classList.add("is-in");
        } else {
          setTimeout(() => el.classList.add("is-in"), delay);
          el.querySelectorAll(".rl").forEach((l, i) =>
            setTimeout(() => l.classList.add("is-in"), delay + i * 110),
          );
        }
        revealObserver.unobserve(el);
      });
    },
    { threshold: 0.18, rootMargin: "0px 0px -6% 0px" },
  );

  revealScan();
  // split targets belong to the observer as their own unit
  document
    .querySelectorAll("[data-split]")
    .forEach((el) => revealObserver.observe(el));
})();

/* --------------------------------------------------------------------------
   6. Parallax — images drift slower than the page (rAF, transform-only)
   -------------------------------------------------------------------------- */
(() => {
  if (prefersReduced) return;
  const items = [...document.querySelectorAll("[data-plx]")].map((el) => ({
    el,
    speed: parseFloat(el.dataset.plx) || 0.1,
  }));
  const frames = [...document.querySelectorAll("[data-plx-img] img")];

  const update = () => {
    const vh = innerHeight;
    items.forEach(({ el, speed }) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80) return;
      const delta = (r.top + r.height / 2 - vh / 2) * speed;
      el.style.transform = `translate3d(0, ${-delta}px, 0)`;
    });
    frames.forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80) return;
      const delta = (r.top + r.height / 2 - vh / 2) * -0.06;
      img.style.transform = `translate3d(0, ${delta}px, 0) scale(1.12)`;
    });
  };

  let queued = false;
  addEventListener(
    "scroll",
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        update();
        queued = false;
      });
    },
    { passive: true },
  );
  update();
})();

/* --------------------------------------------------------------------------
   7. Advantage deck — cards fan like a held hand, swipe or arrow through
   -------------------------------------------------------------------------- */
(() => {
  const deck = document.getElementById("advantageDeck");
  if (!deck) return;
  const cards = [...deck.querySelectorAll(".deck__card")];
  const prev = document.getElementById("deckPrev");
  const next = document.getElementById("deckNext");
  const counter = document.getElementById("deckCounter");
  const N = cards.length;
  let i = 0;

  const layout = () => {
    cards.forEach((card, k) => {
      const off = k - i;
      if (off < 0) {
        // already played — flies out
        card.style.transform = `translateX(calc(-50% - ${-off * 120}%)) rotate(-8deg)`;
        card.style.opacity = 0;
        card.style.zIndex = 0;
        card.style.pointerEvents = "none";
      } else {
        const spread = Math.min(off, 4);
        card.style.transform = `translateX(calc(-50% + ${spread * 5.5}%)) translateY(${spread * -14}px) rotate(${spread * 2.2}deg) scale(${1 - spread * 0.045})`;
        card.style.opacity = spread > 4 ? 0 : 1;
        card.style.zIndex = N - off;
        card.style.pointerEvents = off === 0 ? "auto" : "none";
      }
    });
    counter.innerHTML = `<b>${String(i + 1).padStart(2, "0")}</b><span>/ ${String(N).padStart(2, "0")}</span>`;
    prev.disabled = i === 0;
    next.disabled = i === N - 1;
  };

  prev.addEventListener("click", () => {
    i = clamp(i - 1, 0, N - 1);
    layout();
  });
  next.addEventListener("click", () => {
    i = clamp(i + 1, 0, N - 1);
    layout();
  });

  let startX = null;
  deck.addEventListener("pointerdown", (e) => {
    startX = e.clientX;
  });
  deck.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 48) {
      i = clamp(i + (dx < 0 ? 1 : -1), 0, N - 1);
      layout();
    }
    startX = null;
  });

  layout();
})();

/* --------------------------------------------------------------------------
   8. Horizontal sliders — infrastructure & technology (drag + snap)
   -------------------------------------------------------------------------- */
class HSlider {
  constructor(root, bar, counter) {
    this.root = root;
    this.track = root.querySelector(".hslider__track");
    this.slides = [...root.querySelectorAll(".hslider__slide")];
    this.bar = bar;
    this.counter = counter;
    this.index = 0;
    this.x = 0;
    this.dragging = false;

    this.bind();
    this.measure();
    addEventListener("resize", () => this.measure());
  }
  measure() {
    this.slideW =
      this.slides[0].offsetWidth +
      parseFloat(getComputedStyle(this.track).gap || 22);
    this.max = Math.max(
      0,
      this.slides.length * this.slideW - this.root.offsetWidth,
    );
    this.render(true);
  }
  bind() {
    let startX = 0,
      startTx = 0,
      moved = false;
    this.track.addEventListener("pointerdown", (e) => {
      this.dragging = true;
      moved = false;
      startX = e.clientX;
      startTx = this.x;
      this.track.style.transition = "none";
      this.root.setPointerCapture?.(e.pointerId);
    });
    this.root.addEventListener("pointermove", (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) moved = true;
      this.x = clamp(startTx + dx, -this.max - 60, 60);
      this.paint();
    });
    const end = (e) => {
      if (!this.dragging) return;
      this.dragging = false;
      this.track.style.transition = "";
      if (moved) {
        this.index = clamp(
          Math.round(-this.x / this.slideW),
          0,
          this.slides.length - 1,
        );
        this.snap();
      }
    };
    this.root.addEventListener("pointerup", end);
    this.root.addEventListener("pointercancel", end);
    // stop click-through after a drag
    this.root.addEventListener(
      "click",
      (e) => {
        if (moved) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true,
    );
  }
  snap() {
    const target = clamp(-this.index * this.slideW, -this.max, 0);
    this.x = target;
    this.render();
  }
  paint() {
    this.track.style.transform = `translate3d(${this.x}px,0,0)`;
  }
  render(instant) {
    if (instant) this.track.style.transition = "none";
    this.paint();
    if (instant)
      requestAnimationFrame(() => (this.track.style.transition = ""));
    const span = this.bar.parentElement.offsetWidth;
    const thumbW = span / this.slides.length;
    if (this.bar)
      this.bar.style.transform = `translateX(${(-this.x / this.slideW) * thumbW}px) scaleX(${1 / this.slides.length})`;
    if (this.bar) this.bar.style.transformOrigin = "0 50%";
    if (this.counter) {
      const n = clamp(
        Math.round(-this.x / this.slideW) + 1,
        1,
        this.slides.length,
      );
      this.counter.innerHTML = `<b>${String(n).padStart(2, "0")}</b><span>/ ${String(this.slides.length).padStart(2, "0")}</span>`;
    }
  }
}
(() => {
  const infra = document.getElementById("infraSlider");
  if (infra)
    new HSlider(
      infra,
      document.getElementById("infraBar"),
      document.getElementById("infraCounter"),
    );
  const tech = document.getElementById("techSlider");
  if (tech)
    new HSlider(
      tech,
      document.getElementById("techBar"),
      document.getElementById("techCounter"),
    );
})();

/* --------------------------------------------------------------------------
   9. Daily schedule — timed crossfade, auto-advances until you touch it
   -------------------------------------------------------------------------- */
(() => {
  const section = document.querySelector(".schedule");
  if (!section) return;
  const tabs = [...section.querySelectorAll(".schedule__rail button")];
  const figs = [...section.querySelectorAll(".schedule__media figure")];
  const slides = [
    ...section.querySelectorAll(".schedule__slides .schedule__slide"),
  ];
  const chip = document.getElementById("scheduleChip");
  const DUR = 6500;
  let i = 0,
    auto = true,
    timer = null;

  section.style.setProperty("--slide-dur", DUR + "ms");

  const show = (n) => {
    i = (n + tabs.length) % tabs.length;
    tabs.forEach((t, k) => {
      t.classList.toggle("is-active", k === i);
      t.setAttribute("aria-selected", String(k === i));
    });
    figs.forEach((f, k) => f.classList.toggle("is-active", k === i));
    slides.forEach((s, k) => s.classList.toggle("is-active", k === i));
    chip.textContent = tabs[i].textContent;
    if (auto) {
      section.classList.remove("is-auto");
      void section.offsetWidth; // restart the CSS progress bar
      section.classList.add("is-auto");
      clearTimeout(timer);
      timer = setTimeout(() => show(i + 1), DUR);
    }
  };

  tabs.forEach((t, k) =>
    t.addEventListener("click", () => {
      auto = false;
      section.classList.remove("is-auto");
      clearTimeout(timer);
      show(k);
    }),
  );

  timer = setTimeout(() => show(1), DUR);
  section.classList.add("is-auto");
})();

/* --------------------------------------------------------------------------
   10. Residence plans — tabs swap the drawing and its facts
   -------------------------------------------------------------------------- */
(() => {
  const DATA = {
    studio: {
      name: "Studios",
      area: "28 – 34 m²",
      specs: [
        ["Floor-to-ceiling glass", "3.1 m"],
        ["Kitchen", "Integrated, stone top"],
        ["View", "Courtyard or river"],
        ["Finishing", "Full, furniture-ready"],
      ],
    },
    one: {
      name: "One-bedroom",
      area: "36 – 48 m²",
      specs: [
        ["Bedroom", "Separate, walk-in wardrobe"],
        ["Ceilings", "3.2 m"],
        ["View", "River, from floor 4"],
        ["Balcony", "French, glazed"],
      ],
    },
    two: {
      name: "Two-bedroom",
      area: "56 – 67 m²",
      specs: [
        ["Layout", "Corner options, dual aspect"],
        ["Bathrooms", "Two full"],
        ["Ceilings", "3.2 m"],
        ["Storage", "Hall dressing wall"],
      ],
    },
    three: {
      name: "Three-bedroom",
      area: "74 – 89 m²",
      specs: [
        ["Layout", "Master wing + study"],
        ["Aspect", "River and park"],
        ["Bathrooms", "Three"],
        ["Laundry", "Dedicated room"],
      ],
    },
    terrace: {
      name: "Terraced residences",
      area: "67 – 81 m²",
      specs: [
        ["Terrace", "18 – 26 m², south-west"],
        ["Outdoor tap & drain", "Fitted"],
        ["Ceilings", "3.4 m"],
        ["Aspect", "Sunset side"],
      ],
    },
    pent: {
      name: "Penthouses",
      area: "96 – 150 m²",
      specs: [
        ["Glass roof", "Over the gallery living room"],
        ["Ceilings", "4.6 m"],
        ["Sky terrace", "Up to 40 m²"],
        ["Parking", "Two private bays"],
      ],
    },
  };

  const tabs = [...document.querySelectorAll(".plan-tabs button")];
  const figs = [...document.querySelectorAll(".plan-fig")];
  const nameEl = document.getElementById("planName");
  const areaEl = document.getElementById("planArea");
  const specEl = document.getElementById("planSpecs");
  if (!tabs.length) return;

  tabs.forEach((btn) =>
    btn.addEventListener("click", () => {
      const key = btn.dataset.plan;
      tabs.forEach((b) => b.classList.toggle("is-active", b === btn));
      figs.forEach((f) =>
        f.classList.toggle("is-active", f.dataset.plan === key),
      );
      const d = DATA[key];
      nameEl.textContent = d.name;
      areaEl.textContent = d.area;
      specEl.innerHTML = d.specs
        .map(([k, v]) => `<li><span>${k}</span><span>${v}</span></li>`)
        .join("");
    }),
  );
})();

/* --------------------------------------------------------------------------
   11. Modals — video, offers, gallery (one tiny engine for all three)
   -------------------------------------------------------------------------- */
const openModal = (() => {
  let current = null;

  const close = () => {
    if (!current) return;
    current.classList.remove("is-open");
    document.body.classList.remove("is-locked");
    const video = current.querySelector("video");
    if (video) video.pause();
    current = null;
  };

  const open = (name) => {
    const modal = document.getElementById("modal-" + name);
    if (!modal) return;
    current = modal;
    modal.classList.add("is-open");
    document.body.classList.add("is-locked");
    if (name === "video") {
      const v = document.getElementById("promoVideo");
      const fb = document.getElementById("videoFallback");
      v.addEventListener(
        "error",
        () => {
          v.style.display = "none";
          fb.hidden = false;
        },
        { once: true },
      );
      v.load();
    }
  };

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-modal]");
    if (trigger) {
      e.preventDefault();
      open(trigger.dataset.modal);
      return;
    }
    if (e.target.closest("[data-close]")) close();
    if (current && e.target === current) close();
    const closeLink = e.target.closest("[data-close-link]");
    if (closeLink) close();
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });

  return open;
})();

/* --------------------------------------------------------------------------
   12. Gallery modal slider
   -------------------------------------------------------------------------- */
(() => {
  const stage = document.getElementById("galStage");
  if (!stage) return;
  const figs = [...stage.querySelectorAll("figure")];
  const counter = document.getElementById("galCounter");
  const text = document.getElementById("galText");
  const CAPTIONS = [
    "The towers at dusk — bronze, glass and the last of the light.",
    "The grand lobby, mid-evening. The chandelier falls like slow rain.",
    "The courtyard at golden hour, when the lindens do their work.",
    "Three lanes, twenty-five metres, nobody in your way.",
    "The courtyard hearth — the fountain runs until October.",
    "The maple alley, two weeks past its October peak.",
    "The fountain garden, lit for the evening.",
    "The Capital — dinner downstairs, done properly.",
    "A three-bedroom living room, corner aspect, 19th floor.",
    "Penthouse gallery under the glass roof, 4.6 metres of air.",
    "A private terrace just after the weather cleared.",
  ];
  const N = figs.length;
  let i = 0;

  const show = (n) => {
    i = (n + N) % N;
    figs.forEach((f, k) => f.classList.toggle("is-active", k === i));
    counter.innerHTML = `<b>${String(i + 1).padStart(2, "0")}</b><span>/ ${String(N).padStart(2, "0")}</span>`;
    text.textContent = CAPTIONS[i] || "";
  };

  document
    .getElementById("galPrev")
    .addEventListener("click", () => show(i - 1));
  document
    .getElementById("galNext")
    .addEventListener("click", () => show(i + 1));
  addEventListener("keydown", (e) => {
    if (!document.getElementById("modal-gallery").classList.contains("is-open"))
      return;
    if (e.key === "ArrowRight") show(i + 1);
    if (e.key === "ArrowLeft") show(i - 1);
  });
})();

/* --------------------------------------------------------------------------
   13. Cookie bar — appears once, remembers your answer
   -------------------------------------------------------------------------- */
(() => {
  const bar = document.getElementById("cookies");
  const KEY = "aurelia-cookies";
  let agreed = false;
  try {
    agreed = localStorage.getItem(KEY) === "yes";
  } catch (e) {}

  if (!agreed) setTimeout(() => bar.classList.add("is-shown"), 2400);

  document.getElementById("cookiesAccept").addEventListener("click", () => {
    bar.classList.remove("is-shown");
    try {
      localStorage.setItem(KEY, "yes");
    } catch (e) {}
  });
})();

/* --------------------------------------------------------------------------
   14. Viewing form — validates politely, then pretends nothing could
       possibly go wrong (wire the fetch() call to your own endpoint)
   -------------------------------------------------------------------------- */
(() => {
  const form = document.getElementById("tourForm");
  const ok = document.getElementById("formOk");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.querySelector("#fName");
    const phone = form.querySelector("#fPhone");
    if (!name.value.trim() || !phone.value.trim()) {
      [name, phone].forEach((f) => {
        if (!f.value.trim()) f.style.borderColor = "#c86a5f";
      });
      return;
    }
    // To make this real: POST FormData to your CRM / endpoint here.
    const btn = form.querySelector('button[type="submit"] span');
    btn.textContent = "Sending…";
    setTimeout(() => {
      form.classList.add("is-sent");
      ok.classList.add("is-shown");
    }, 900);
  });

  form
    .querySelectorAll("input")
    .forEach((inp) =>
      inp.addEventListener("input", () => (inp.style.borderColor = "")),
    );
})();
