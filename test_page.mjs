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

test('sending the form opens an email with the message filled in', () => {
  const typed = { name: 'Test & Person', email: 'visitor@example.com', message: 'Hello,\nis 50% #1?' };
  const form = { action: html.match(/<form[^>]*\baction="([^"]*)"/)?.[1] };
  form.addEventListener = (type, fn) => { form[type] = fn; };
  const page = {
    location: {},
    document: {
      getElementById: id => ({ value: typed[id] }),
      querySelector: selector => (selector === '.contact-form' ? form : null),
      querySelectorAll: () => [],
    },
  };
  vm.runInNewContext(html.match(/<script>([\s\S]*)<\/script>/)[1], page);
  assert.ok(form.submit, 'nothing happens when the form is sent');
  let stopped = false;
  form.submit({ preventDefault: () => { stopped = true; } });
  assert.ok(stopped, 'the page would reload and lose the message');

  const mail = new URL(page.location.href);
  assert.equal(mail.protocol, 'mailto:');
  assert.ok(html.includes(`<p>Email: ${mail.pathname}</p>`), 'must go to the address shown on the page');
  assert.equal(mail.searchParams.get('subject'), 'Message from Test & Person');
  assert.equal(mail.searchParams.get('body'), 'Hello,\r\nis 50% #1?\r\n\r\nTest & Person\r\nvisitor@example.com');
});

test('no template placeholders are left', () => {
  assert.doesNotMatch(html, /\/api\/placeholder|Your Name/);
});
