import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = readFileSync(new URL('../counter.js', import.meta.url), 'utf8');
function visit() {
  const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'http://localhost/' });
  dom.window.eval(script);
  return dom;
}

test('garden birds start at zero with accessible add buttons', () => {
  const dom = visit();
  const rows = [...dom.window.document.querySelectorAll('.bird-list li')];
  assert.ok(rows.length >= 5);
  assert.ok(rows.some((row) => row.querySelector('.bird-name').textContent === 'Robin'));
  for (const row of rows) {
    const name = row.querySelector('.bird-name').textContent;
    assert.equal(row.querySelector('.bird-count').textContent, '0');
    assert.equal(row.querySelector('button').textContent, '+');
    assert.equal(row.querySelector('button').getAttribute('aria-label'), `Add one ${name}`);
  }
  assert.equal(dom.window.document.querySelector('#total').textContent, '0');
  dom.window.close();
});

test('adding birds updates only their counts and the total', () => {
  const dom = visit();
  const rows = dom.window.document.querySelectorAll('.bird-list li');
  rows[0].querySelector('button').click();
  rows[0].querySelector('button').click();
  rows[1].querySelector('button').click();
  assert.equal(rows[0].querySelector('.bird-count').textContent, '2');
  assert.equal(rows[1].querySelector('.bird-count').textContent, '1');
  assert.equal(rows[2].querySelector('.bird-count').textContent, '0');
  assert.equal(dom.window.document.querySelector('#total').textContent, '3');
  dom.window.close();
});

test('each bird button adds one to its count and the total', () => {
  const dom = visit();
  const rows = [...dom.window.document.querySelectorAll('.bird-list li')];
  rows.forEach((row, index) => {
    row.querySelector('button').click();
    assert.equal(row.querySelector('.bird-count').textContent, '1');
    assert.equal(dom.window.document.querySelector('#total').textContent, String(index + 1));
  });
  dom.window.close();
});

test('a new visit starts all counts fresh', () => {
  const first = visit();
  first.window.document.querySelector('.bird-list button').click();
  assert.equal(first.window.document.querySelector('#total').textContent, '1');
  first.window.close();
  const next = visit();
  assert.equal(next.window.document.querySelector('#total').textContent, '0');
  for (const count of next.window.document.querySelectorAll('.bird-count')) assert.equal(count.textContent, '0');
  next.window.close();
});
