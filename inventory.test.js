const assert = require('node:assert/strict');
const { beforeEach, test } = require('node:test');
const { Inventory, validateItem } = require('./inventory.js');

const BALL = { thumbnail: '', product: 'Ball', description: 'Size 5', price: '19.90', stock: '10' };

let storage;
let inventory;

beforeEach(() => {
  const values = new Map();
  storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  inventory = new Inventory(storage);
});

test('items survive a page reload', () => {
  inventory.add(BALL);
  const [item] = new Inventory(storage).list();
  assert.deepEqual(item, {
    id: 1, thumbnail: '', product: 'Ball', description: 'Size 5', price: 19.9, stock: 10, deletedReason: null,
  });
});

test('an update keeps the ID', () => {
  const id = inventory.add(BALL);
  inventory.update(id, { ...BALL, stock: '9' });
  assert.equal(inventory.get(id).stock, 9);
  assert.equal(inventory.list().length, 1);
});

test('deleted items go last, keep their reason and can be restored', () => {
  const first = inventory.add(BALL);
  const second = inventory.add({ ...BALL, product: 'Puck' });
  inventory.remove(first, ' Sold out ');
  assert.deepEqual(inventory.list().map((item) => item.id), [second, first]);
  assert.equal(inventory.get(first).deletedReason, 'Sold out');
  inventory.restore(first);
  assert.deepEqual(inventory.list().map((item) => item.id), [first, second]);
});

test('clear removes everything', () => {
  inventory.add(BALL);
  inventory.clear();
  assert.deepEqual(new Inventory(storage).list(), []);
});

test('invalid items are never saved', () => {
  assert.throws(() => inventory.add({ ...BALL, price: '-1' }));
  assert.equal(inventory.list().length, 0);
});

for (const [field, value] of [
  ['product', '  '], ['description', ''], ['price', ''], ['price', '0'], ['stock', ''], ['stock', '-1'],
  ['stock', '1.5'], ['thumbnail', 'javascript:alert(1)'], ['thumbnail', 'photo.jpg'],
]) {
  test(`${field} cannot be ${JSON.stringify(value)}`, () => {
    assert.deepEqual(Object.keys(validateItem({ ...BALL, [field]: value })), [field]);
  });
}

test('zero stock and a web image are valid', () => {
  assert.deepEqual(validateItem({ ...BALL, stock: '0', thumbnail: 'https://example.com/ball.png' }), {});
});
