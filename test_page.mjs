// No dependencies: node --test test_page.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('portfolio-website.html', import.meta.url), 'utf8');

test('every link inside the page leads to a section that exists', () => {
  const targets = [...html.matchAll(/href="#([^"]*)"/g)].map(m => m[1]);
  assert.ok(targets.length > 0);
  assert.deepEqual(targets.filter(id => !id || !html.includes(`id="${id}"`)), []);
});
