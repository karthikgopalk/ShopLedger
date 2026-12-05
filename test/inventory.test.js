'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

test('REGRESSION: inventory.check allows buying exactly the last sellable unit', function () {
  var products = [{ id: 1, name: 'Tea', stock: 1, reserved: 0 }];
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: inventory.check rejects qty 2 and accepts qty 0 against one sellable unit', function () {
  var products = [{ id: 1, name: 'Tea', stock: 1, reserved: 0 }];
  assert.equal(inventory.check(products, [{ id: 1, qty: 2 }]).ok, false);
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 0 }]), { ok: true });
});

test('REGRESSION: reserved stock is excluded and exact remaining sellable quantity is allowed', function () {
  var products = [{ id: 1, name: 'Tea', stock: 4, reserved: 3 }];
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
  assert.equal(inventory.check(products, [{ id: 1, qty: 2 }]).ok, false);
});

test('REGRESSION: cancelling a pending routed order restores stock and leaves wholesale reservations intact', function () {
  var product = { id: 1, sku: 'TEA-1', name: 'Tea', hsn: '0902', price: 10, stock: 5, reserved: 2 };
  var db = {
    products: [product],
    orders: [{
      id: 1001,
      status: 'pending',
      paymentMode: 'cash',
      items: [{ id: 1, sku: 'TEA-1', name: 'Tea', hsn: '0902', price: 10, qty: 2 }]
    }]
  };
  var before = { stock: product.stock, reserved: product.reserved };

  inventory.reserve(db.products, db.orders[0].items);
  var afterReserve = { stock: product.stock, reserved: product.reserved };
  assert.deepEqual(orders.cancel(db, 1001, 'test').ok, true);
  var afterCancel = { stock: product.stock, reserved: product.reserved };

  assert.deepEqual({ before: before, afterReserve: afterReserve, afterCancel: afterCancel }, {
    before: { stock: 5, reserved: 2 },
    afterReserve: { stock: 3, reserved: 2 },
    afterCancel: { stock: 5, reserved: 2 }
  });
});

test('REGRESSION: sell the last sellable unit and restore cancelled order stock exactly once', function () {
  var product = { id: 1, sku: 'TEA-1', name: 'Tea', hsn: '0902', price: 10, stock: 1, reserved: 0 };
  var items = [{ id: 1, sku: 'TEA-1', name: 'Tea', hsn: '0902', price: 10, qty: 1 }];
  assert.deepEqual(inventory.check([product], items), { ok: true });
  assert.equal(inventory.check([product], [{ id: 1, qty: 2 }]).ok, false);

  var db = {
    products: [product],
    orders: [{ id: 1001, status: 'pending', paymentMode: 'cash', items: items }]
  };
  inventory.reserve(db.products, items);
  assert.equal(product.stock, 0);
  assert.equal(orders.cancel(db, 1001, 'test').ok, true);
  assert.equal(product.stock, 1);
  assert.equal(product.reserved, 0);
  assert.equal(orders.cancel(db, 1001, 'test').ok, false);
  assert.equal(product.stock, 1);
});
