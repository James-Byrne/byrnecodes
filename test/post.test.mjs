import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VARIANT, css, exists, page } from './helpers.mjs';

const tw = page('2020/01/03/ember-and-tailwind.html');
const ty = page('2019/06/05/types-in-ember.html');
const re = page('2018/07/18/ember-a-retrospective.html');
const map = page('2026/12/22/a-map-of-my-agent-skills.html');
const green = page('2026/12/22/green-suites-broken-app.html');
const swiss = page('2026/11/16/test-first-delivery-with-ai-agents.html');
const every = [tw, ty, re, swiss, green, map];
const text = (el) => el.textContent.replace(/\s+/g, ' ').trim();

test('title block', () => {
  assert.equal(tw.querySelectorAll('h1').length, 1);
  assert.equal(tw.querySelector('h1').textContent.trim(), 'Ember and tailwindcss');
  assert.equal(
    tw.querySelector('.post-dek').textContent.trim(),
    tw.querySelector('meta[name="description"]').getAttribute('content'),
  );
  assert.match(text(tw.querySelector('.post-meta')), /^3 January 2020 · Ember · CSS · \d+ min read$/);
  assert.equal(tw.querySelector('a[href="/#writing"]:not([data-num])').textContent.trim(), '← All writing');
});

test('banner fit follows smallBackdropImage', () => {
  const b = tw.querySelector('img.post-banner');
  assert.equal(b.getAttribute('src'), '/assets/img/blog-posts/ember-and-tailwind/backdrop.png');
  assert.equal(b.getAttribute('alt'), '');
  assert.ok(b.classList.contains('is-contained'));
  assert.ok(!ty.querySelector('img.post-banner').classList.contains('is-contained'));
});

test('every post body starts at h2 and has no h1', () => {
  for (const d of every) {
    assert.equal(d.querySelectorAll('.prose h1').length, 0);
    assert.equal(d.querySelector('.prose h2, .prose h3, .prose h4').tagName, 'H2');
  }
});

test('one pull quote; asides stay plain', () => {
  assert.equal(tw.querySelectorAll('.prose blockquote.pull').length, 1);
  assert.equal(ty.querySelectorAll('.prose blockquote.pull').length, 0);
  assert.ok(ty.querySelectorAll('.prose blockquote').length > 0);
});

test('every image has alt text', () => {
  for (const d of every)
    for (const img of d.querySelectorAll('.prose img')) assert.ok(img.getAttribute('alt'), img.getAttribute('src'));
});

test('code is highlighted with the dark theme', () => {
  assert.ok(tw.querySelector('.prose pre.highlight .nt'));
  for (const hex of ['#f6a28c', '#90cdf4', '#9ae6b4', '#fbd38d', '#a0aec0']) assert.ok(css().includes(hex), hex);
  assert.ok(!css().includes('#60a0b0'));
});

test('author aside and older/newer', () => {
  assert.equal(tw.querySelector('aside[aria-label="About the author"] img').getAttribute('alt'), 'James Byrne');
  assert.equal(tw.querySelector('a.post-older').getAttribute('href'), '/2019/06/05/types-in-ember');
  assert.equal(tw.querySelector('a.post-newer').getAttribute('href'), '/2026/11/16/test-first-delivery-with-ai-agents');
  assert.equal(swiss.querySelector('a.post-older').getAttribute('href'), '/2020/01/03/ember-and-tailwind');
  assert.equal(swiss.querySelector('a.post-newer').getAttribute('href'), '/2026/12/22/green-suites-broken-app');
  assert.equal(map.querySelector('a.post-older').getAttribute('href'), '/2026/12/22/green-suites-broken-app');
  assert.equal(map.querySelector('a.post-newer'), null);
  assert.equal(re.querySelector('a.post-older'), null);
  assert.equal(re.querySelector('a.post-newer').getAttribute('href'), '/2019/06/05/types-in-ember');
});

test('a title-only post renders no empty parts', () => {
  const m = page('2026/01/01/fixture-1.html', VARIANT);
  assert.equal(m.querySelector('img.post-banner'), null);
  assert.equal(m.querySelector('.post-dek'), null);
  assert.match(text(m.querySelector('.post-meta')), /^1 January 2026 · \d+ min read$/);
});

test('prose cannot widen the page', () => {
  assert.match(css(), /\.prose pre\{[^}]*overflow-x:auto/);
  assert.match(css(), /\.prose\{[^}]*overflow-wrap:(anywhere|break-word)/);
});

test('possessive "its" typos are fixed and "it is" contractions kept', () => {
  const prose = text(tw.querySelector('.prose'));
  assert.ok(prose.includes('its functional/compositional nature'));
  assert.ok(prose.includes('I also love its component system'));
  assert.ok(prose.includes('But it’s not really a nice looking button yet'));
});

test('descriptions say what each post covers, at search-snippet length', () => {
  for (const d of every) {
    const description = d.querySelector('meta[name="description"]').getAttribute('content');
    assert.ok(description.length >= 120 && description.length <= 160, `${description.length}: ${description}`);
    assert.ok(!/!\?|they goes/.test(description), description);
  }
});

test('prose links are absolute or site-relative', () => {
  for (const d of every)
    for (const a of d.querySelectorAll('.prose a[href]'))
      assert.match(a.getAttribute('href'), /^(https?:\/\/|\/|#|mailto:)/, a.getAttribute('href'));
});

test('the dead Octane article link points at its archived copy', () => {
  assert.ok(
    ty.querySelector(
      '.prose a[href="https://web.archive.org/web/20220331122851/https://www.pzuraq.com/coming-soon-in-ember-octane-part-1-native-classes/"]',
    ),
  );
});

test('post images declare their size so the page does not shift', () => {
  for (const d of every)
    for (const img of d.querySelectorAll('.prose img')) {
      assert.match(img.getAttribute('width') ?? '', /^\d+$/, img.getAttribute('src'));
      assert.match(img.getAttribute('height') ?? '', /^\d+$/, img.getAttribute('src'));
    }
});

test('the tailwind post opens with a dated note that it is out of date', () => {
  const first = tw.querySelector('.prose').firstElementChild;
  assert.equal(first.tagName, 'BLOCKQUOTE');
  assert.match(text(first), /^Update, November 2026: this post was written for Tailwind CSS v1/);
});

test('the Swiss cheese post opens with a dated note on the design gap', () => {
  const first = swiss.querySelector('.prose').firstElementChild;
  assert.equal(first.tagName, 'BLOCKQUOTE');
  assert.match(text(first), /^Update, December 2026: the design gap/);
});

test('the AI posts only link to posts that exist', () => {
  for (const d of [swiss, green, map])
    for (const a of d.querySelectorAll('.prose a[href^="/20"]')) assert.ok(exists(`${a.getAttribute('href').slice(1)}.html`), a.getAttribute('href'));
});

test('the skills map has a phone version', () => {
  const source = map.querySelector('.prose picture source');
  assert.equal(source.getAttribute('media'), '(max-width: 639px)');
  assert.ok(exists(source.getAttribute('srcset').slice(1)));
  assert.ok(exists(map.querySelector('.prose picture img').getAttribute('src').slice(1)));
});

test('reading time counts words, not markup', () => {
  for (const d of every) {
    const words = d.querySelector('.prose').textContent.trim().split(/\s+/).length;
    assert.match(text(d.querySelector('.post-meta')), new RegExp(` · ${Math.ceil(words / 200)} min read$`));
  }
});
