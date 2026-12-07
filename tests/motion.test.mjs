import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

const read = file => readFile(new URL(`../${file}`, import.meta.url), 'utf8');
const [rawCSS, app, html] = await Promise.all([read('dist/field-panorama.css'), read('dist/app.mjs'), read('dist/index.html')]);
// Comments are stripped so documented examples cannot satisfy a selector check.
const css = rawCSS.replace(/\/\*[\s\S]*?\*\//g, '');
const compact = text => text.replace(/\s+/g, '');
const motionTokens = new Map([...css.matchAll(/(--motion-[\w-]+)\s*:\s*([^;}]+)/g)].map(match => [match[1], match[2].trim()]));
const usedTokens = new Set([...css.matchAll(/var\((--motion-[\w-]+)\)/g)].map(match => match[1]));
const keyframes = new Set([...css.matchAll(/@keyframes\s+([\w-]+)/g)].map(match => match[1]));

function animationNames() {
  const names = [];
  const ignored = new Set(['linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out', 'step-start', 'step-end',
    'infinite', 'normal', 'reverse', 'alternate', 'alternate-reverse', 'none', 'forwards', 'backwards', 'both',
    'running', 'paused', 'initial', 'inherit', 'unset', 'revert']);
  for (const declaration of css.matchAll(/\banimation\s*:\s*([^;}]+)/g)) {
    for (const part of declaration[1].split(',')) {
      for (const token of part.trim().split(/\s+/)) {
        if (!token || token.includes('(') || ignored.has(token)) continue;
        if (/^[\d.]+m?s$/.test(token) || /^\d*\.?\d+$/.test(token)) continue;
        names.push(token);
      }
    }
  }
  return names;
}

function mediaBlock(query) {
  const start = css.search(new RegExp(`@media\\s*\\(${query}\\)`));
  assert.notEqual(start, -1, `expected an @media (${query}) block`);
  let depth = 0;
  for (let index = css.indexOf('{', start); index < css.length; index++) {
    if (css[index] === '{') depth++;
    if (css[index] === '}' && --depth === 0) return css.slice(css.indexOf('{', start) + 1, index);
  }
  assert.fail(`unclosed @media (${query}) block`);
}

test('MT-01 the motion tempo is declared in tokens and never transitions every property', () => {
  for (const token of ['--motion-fast', '--motion-base', '--motion-slow', '--motion-ease', '--motion-ease-out']) {
    assert.ok(motionTokens.has(token), `missing ${token}`);
  }
  const milliseconds = name => Number(motionTokens.get(name).replace('ms', ''));
  assert.ok(milliseconds('--motion-fast') < milliseconds('--motion-base'), 'interaction should be faster than an entrance');
  assert.ok(milliseconds('--motion-base') < milliseconds('--motion-slow'), 'entrance should be faster than a title');
  assert.ok(milliseconds('--motion-slow') <= 400, 'no transition should run longer than 400 ms');
  for (const token of usedTokens) assert.ok(motionTokens.has(token), `undefined motion token ${token}`);
  assert.doesNotMatch(css, /transition\s*:\s*all\b/, 'transition:all forces needless style work');
});

test('MT-02 every animation name resolves to a keyframes rule and every keyframes rule is used', () => {
  const names = animationNames();
  assert.ok(names.length > 0, 'expected at least one animation');
  for (const name of names) assert.ok(keyframes.has(name), `undefined @keyframes ${name}`);
  for (const name of keyframes) assert.ok(names.includes(name), `unused @keyframes ${name}`);
  assert.ok(keyframes.has('view-in'), 'the view entrance animation is missing');
  assert.ok(keyframes.has('title-in'), 'the title entrance animation is missing');
});

test('MT-03 reduced motion removes animation, delay, transitions and pointer movement', () => {
  const block = compact(mediaBlock('prefers-reduced-motion:\\s*reduce'));
  assert.match(block, /animation-duration:\.01ms!important/);
  assert.match(block, /animation-delay:0ms!important/);
  assert.match(block, /animation-iteration-count:1!important/);
  assert.match(block, /transition-duration:\.01ms!important/);
  assert.match(block, /\.stat:hover[^{]*\{transform:none/);
  assert.match(block, /\.button:not\(:disabled\):active\{transform:none/);
  assert.match(block, /dialog\[open\]\{opacity:1!important;transform:none!important\}/);
  assert.match(block, /dialog\[open\]::backdrop\{opacity:1!important\}/);
});

test('MT-04 views and titles are marked for entrance and interaction states transition', () => {
  assert.ok(/classList\.add\('view-enter'\)/.test(app), 'app.mjs must mark each rendered view');
  assert.ok(/classList\.add\('title-enter'\)/.test(app), 'app.mjs must mark the page title');
  assert.match(css, /#view\.view-enter>\*\{[^}]*animation:view-in/);
  assert.match(css, /#heading\.title-enter\{[^}]*animation:title-in/);
  assert.match(css, /\.nav[^{]*\{[^}]*transition:[^}]*border-color/);
  assert.match(css, /\.button\{[^}]*transition:[^}]*transform/);
  assert.match(css, /\.stat:hover[^{]*\{[^}]*transform:translateY\(-3px\)/);
  assert.match(css, /\.state-map path\{[^}]*transition:[^}]*fill/);
  assert.match(css, /dialog\{[^}]*transition:[^}]*opacity/);
  assert.doesNotMatch(css, /allow-discrete/, 'dialogs must close immediately so close handlers are not delayed by an exit transition');
  const style = html.indexOf('href="style.css"');
  const panorama = html.indexOf('href="field-panorama.css"');
  assert.ok(style >= 0 && panorama > style, 'field-panorama.css must load after the base stylesheet');
});
