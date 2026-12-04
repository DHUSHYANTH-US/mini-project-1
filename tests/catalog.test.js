import { test } from 'node:test';
import assert from 'node:assert/strict';
import { catalog, catalogStores } from '../src/catalog.js';
import { packNotes, unpackNotes } from '../src/gift-notes.js';

test('catalog has forty unique direct HTTPS listings on the four official retailers', () => {
  assert.equal(catalog.length, 40);
  assert.equal(new Set(catalog.map(p => p.id)).size, 40);
  assert.deepEqual(new Set(catalog.map(p => p.store)), new Set(catalogStores));
  const hosts = { Amazon: 'www.amazon.in', Flipkart: 'www.flipkart.com', Meesho: 'www.meesho.com', Myntra: 'www.myntra.com' };
  for (const product of catalog) {
    const url = new URL(product.url);
    assert.equal(url.protocol, 'https:');
    assert.equal(url.hostname, hosts[product.store]);
    assert.match(url.pathname, /\/dp\/|\/p\/|\/\d+\/buy/);
  }
});
test('saved catalogue references and personal notes survive edits and database trimming', () => {
  for (const product of catalog) {
    const stored = packNotes(product.id, 'A thoughtful note');
    assert.deepEqual(unpackNotes(stored), {productId: product.id, text: 'A thoughtful note'});
    assert.deepEqual(unpackNotes(packNotes(product.id, '').trim()), {productId: product.id, text: ''});
  }
  assert.deepEqual(unpackNotes('A personal note'), {productId: '', text: 'A personal note'});
});
