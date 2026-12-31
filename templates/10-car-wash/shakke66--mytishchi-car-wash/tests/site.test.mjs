import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => existsSync(resolve(root, name))
  ? readFileSync(resolve(root, name), 'utf8')
  : '';
const pages = ['index.html', 'dogovor.html'];
const html = Object.fromEntries(pages.map((name) => [name, read(name)]));
const css = read('styles.css');
const js = read('script.js');

function cssDeclarations(selector) {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selectors]) => selectors.split(',').some((item) => item.trim() === selector))
    .map(([, , declarations]) => declarations)
    .join('\n');
}

function cssColor(name) {
  return css.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1] ?? '';
}

function luminance(hex) {
  const channels = [1, 3, 5]
    .map((index) => Number.parseInt(hex.slice(index, index + 2), 16) / 255)
    .map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return (0.2126 * channels[0]) + (0.7152 * channels[1]) + (0.0722 * channels[2]);
}

function contrastRatio(first, second) {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

function ids(markup) {
  return [...markup.matchAll(/\sid=["']([^"']+)["']/gi)].map((match) => match[1]);
}

function localReferences(markup) {
  return [...markup.matchAll(/\s(?:src|href)=["']([^"']+)["']/gi)]
    .map((match) => match[1])
    .filter((value) => !/^(?:https?:|mailto:|tel:|#|data:)/i.test(value))
    .map((value) => value.split(/[?#]/)[0])
    .filter(Boolean);
}

test('обе страницы используют общие CSS и JS', () => {
  for (const page of pages) {
    assert.match(html[page], /href=["']styles\.css["']/i);
    assert.match(html[page], /<script[^>]+src=["']script\.js["'][^>]*defer/i);
  }
});

test('контактные данные и маршрут сохранены', () => {
  for (const page of pages) {
    assert.match(html[page], /\+7 \(925\) 541-39-30/);
    assert.match(html[page], /\+7 \(915\) 458-30-75/);
    assert.match(html[page], /anoxa72@mail\.ru/);
    assert.match(html[page], /yandex\.ru\/maps\/-\/CTuymH9g/);
  }
});

test('разметка не содержит inline-поведения и javascript URL', () => {
  for (const page of pages) {
    assert.doesNotMatch(html[page], /\sonclick=/i);
    assert.doesNotMatch(html[page], /javascript:/i);
  }
});

test('главная использует нативные details и dialog', () => {
  assert.ok((html['index.html'].match(/<details\b/gi) ?? []).length >= 7);
  assert.match(html['index.html'], /<dialog[^>]+id=["']phoneDialog["']/i);
  assert.match(html['index.html'], /data-menu-toggle/i);
  assert.match(html['index.html'], /aria-controls=["']siteNav["']/i);
});

test('id уникальны на каждой странице', () => {
  for (const page of pages) {
    const all = ids(html[page]);
    assert.equal(new Set(all).size, all.length, `Повторяющиеся id в ${page}`);
  }
});

test('все локальные href и src существуют', () => {
  for (const page of pages) {
    for (const reference of localReferences(html[page])) {
      assert.ok(existsSync(resolve(root, reference)), `${page}: отсутствует ${reference}`);
    }
  }
});

test('README-превью использует корректное JPEG-расширение', () => {
  const previewPath = resolve(root, 'assets/site-preview.jpg');

  assert.ok(existsSync(previewPath), 'Отсутствует assets/site-preview.jpg');
  assert.deepEqual([...readFileSync(previewPath).subarray(0, 3)], [255, 216, 255]);
  assert.match(read('README.md'), /assets\/site-preview\.jpg/);
  assert.match(read('README.ru.md'), /assets\/site-preview\.jpg/);
});

test('внешние ссылки в новом окне защищены rel', () => {
  for (const page of pages) {
    const links = [...html[page].matchAll(/<a\b[^>]*target=["']_blank["'][^>]*>/gi)];
    for (const [link] of links) assert.match(link, /rel=["'][^"']*noopener[^"']*["']/i);
  }
});

test('CSS содержит утверждённые токены и accessibility-состояния', () => {
  for (const color of ['#10191c', '#f3f5f2', '#dde7e5', '#18b7c7', '#087b86', '#ffc247']) {
    assert.ok(css.toLowerCase().includes(color), `Нет цвета ${color}`);
  }
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /@media\s*\(max-width:\s*760px\)/);
});

test('script.js содержит progressive enhancement для ключевых компонентов', () => {
  assert.match(js, /\[data-menu-toggle\]/);
  assert.match(js, /showModal\(\)/);
  assert.match(js, /\[data-gallery-item\]/);
  assert.match(js, /prefers-reduced-motion/);
});

test('длинные подписи условий договора не расширяют мобильную сетку', () => {
  assert.match(cssDeclarations('.b2b-fact strong'), /overflow-wrap:\s*(?:anywhere|break-word)/);
});

test('текстовые ссылки получают мобильную зону нажатия не меньше 44 px', () => {
  for (const selector of ['.hero-side a', '.timeline-step a', '.contact-row a', '.footer-bottom a']) {
    const declarations = cssDeclarations(selector);
    assert.match(declarations, /display:\s*inline-flex/, `${selector}: нет inline-flex`);
    assert.match(declarations, /min-height:\s*44px/, `${selector}: нет min-height 44px`);
  }
});

test('B2B hero содержит четыре ключевых условия договора', () => {
  const hero = html['dogovor.html'].match(/<section[^>]*class=["'][^"']*\bhero--b2b\b[^"']*["'][^>]*>[\s\S]*?<\/section>/i)?.[0] ?? '';

  for (const condition of ['Постоплата за месяц', 'Закрывающие документы', 'Подробный отчёт', 'Работа 24/7']) {
    assert.match(hero, new RegExp(condition, 'i'), `В B2B hero нет условия: ${condition}`);
  }
});

test('финальный B2B CTA сохраняет срок оформления за один день', () => {
  const cta = html['dogovor.html'].match(/<div[^>]*class=["'][^"']*\bcontract-cta\b[^"']*["'][^>]*>[\s\S]*?<\/div>\s*<\/div>/i)?.[0] ?? '';
  assert.match(cta, /оформим все документы за один день/i);
});

test('открытый dialog блокирует прокрутку фоновой страницы', () => {
  assert.match(css, /body:has\(dialog\[open\]\)\s*\{[^}]*overflow:\s*hidden/i);
});

test('текстовые токены проходят WCAG AA на surface-фоне', () => {
  const surface = cssColor('--color-surface');

  for (const token of ['--color-aqua-text', '--color-muted']) {
    const color = cssColor(token);
    assert.ok(color, `Нет цветового токена ${token}`);
    assert.ok(contrastRatio(color, surface) >= 4.5, `${token} не достигает контраста 4.5:1`);
  }
});

test('галерея показывает содержательные подписи фотографий', () => {
  const items = [...html['index.html'].matchAll(/<button\b[^>]*data-gallery-item[^>]*>/gi)].map(([item]) => item);
  const safeImages = new Set(['avtomoika.webp', 'myworks.webp', 'myworks4.webp']);

  assert.equal(items.length, 3);
  for (const item of items) {
    assert.match(item, /data-caption=["'][^"']+["']/i);
    const source = item.match(/data-full=["']([^"']+)["']/i)?.[1] ?? '';
    assert.ok(safeImages.has(source), `Небезопасное изображение в галерее: ${source}`);
  }
  assert.match(cssDeclarations('.gallery-item::after'), /content:\s*attr\(data-caption\)/i);
});

test('публичная версия не содержит сторонние PII и небезопасные медиа', () => {
  const publicMarkup = pages.map((page) => html[page]).join('\n');
  const forbiddenAssets = [
    '36-bi-7264b.webp',
    'myworks2.webp',
    'myworks3.webp',
    'shinomontazh-dlya-gruzovyix-avtomobilej-44-22.webp',
    'favicon.png',
  ];

  for (const asset of forbiddenAssets) {
    assert.ok(!publicMarkup.includes(asset), `Публичная разметка ссылается на ${asset}`);
  }

  assert.doesNotMatch(publicMarkup, /(?:ouid|rtpof|sd)=/i);
  assert.doesNotMatch(
    html['index.html'],
    /\u0415\u0432\u0433\u0435\u043D\u0438\u0439|\u0410\u043D\u0430\u0442\u043E\u043B\u0438\u0439|\u0410\u043B\u0435\u043A\u0441\u0430\u043D\u0434\u0440|\u0418\u043B\u044C\u044F|\u0410\u043B\u0435\u043A\u0441\u0435\u0439/iu,
  );
});
