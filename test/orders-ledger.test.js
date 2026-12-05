'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var orders = require('../lib/orders');
var dates = require('../lib/dates');
var ledger = require('../lib/ledger');

function orderDb() {
  return {
    orders: [
      { id: 1, date: '15/03/2022' },
      { id: 2, date: '30/01/2022' },
      { id: 3, date: '28/12/2021' }
    ]
  };
}

function customerDb() {
  return {
    customers: [{
      id: 1,
      name: 'Meera',
      openingBalance: 0,
      totalBilled: 2432.01,
      totalSettled: 1200
    }],
    nextSettlementId: 1,
    settlements: []
  };
}

test('CURRENT BEHAVIOUR: orders.list returns mixed dates newest first by calendar date', function () {
  var result = orders.list(orderDb());
  assert.deepEqual(result.map(function (order) { return order.date; }), [
    '15/03/2022', '30/01/2022', '28/12/2021'
  ]);
});

test('CURRENT BEHAVIOUR: orders.list applies date-picker YYYY-MM-DD bounds by calendar date', function () {
  var result = orders.list(orderDb(), { from: '2022-01-01', to: '2022-03-31' });
  assert.deepEqual(result.map(function (order) { return order.date; }), [
    '15/03/2022', '30/01/2022'
  ]);
});

test('CURRENT BEHAVIOUR: dates.normalizeDateKey rearranges hyphenated triples without validating them', function () {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '15/03/2022');
  assert.equal(dates.normalizeDateKey(' 2022-13-40 '), '40/13/2022');
  assert.equal(dates.normalizeDateKey('15/03/2022'), '15/03/2022');
  assert.equal(dates.normalizeDateKey(''), '');
});

test('CURRENT BEHAVIOUR: recordSettlement with numeric amount updates Meera to ₹732.01', function () {
  var db = customerDb();
  var result = ledger.recordSettlement(db, 1, 500, 'cash');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('CURRENT BEHAVIOUR: recordSettlement treats a numeric string as a number', function () {
  var db = customerDb();
  var result = ledger.recordSettlement(db, 1, '500', 'cash');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('CURRENT BEHAVIOUR: recordSettlement rejects zero and negative amounts', function () {
  [0, -1].forEach(function (amount) {
    var db = customerDb();
    var result = ledger.recordSettlement(db, 1, amount, 'cash');
    assert.equal(result.ok, false);
    assert.equal(result.error, 'Settlement amount must be greater than zero');
    assert.equal(db.customers[0].totalSettled, 1200);
    assert.equal(db.settlements.length, 0);
  });
});

test('CURRENT BEHAVIOUR: recordSettlement rejects a non-numeric string', function () {
  var db = customerDb();
  var result = ledger.recordSettlement(db, 1, 'not-a-number', 'cash');
  assert.equal(result.ok, false);
  assert.equal(result.error, 'Settlement amount must be greater than zero');
  assert.equal(db.customers[0].totalSettled, 1200);
  assert.equal(db.settlements.length, 0);
});

test('FIXED BEHAVIOUR: order history sorts and filters real dates, and settlements use validated numbers', function () {
  var history = orderDb();
  assert.deepEqual(orders.list(history).map(function (order) { return order.date; }), [
    '15/03/2022', '30/01/2022', '28/12/2021'
  ]);
  assert.deepEqual(orders.list(history, { from: '2022-01-01', to: '2022-03-31' }).map(function (order) {
    return order.date;
  }), ['15/03/2022', '30/01/2022']);

  var db = customerDb();
  var settled = ledger.recordSettlement(db, 1, '500', 'cash');
  assert.equal(settled.ok, true);
  assert.equal(settled.customer.totalSettled, 1700);
  assert.equal(settled.customer.balance, 732.01);

  ['0', '-1', 'not-a-number'].forEach(function (amount) {
    var invalidDb = customerDb();
    var result = ledger.recordSettlement(invalidDb, 1, amount, 'cash');
    assert.equal(result.ok, false);
    assert.equal(invalidDb.customers[0].totalSettled, 1200);
    assert.equal(invalidDb.settlements.length, 0);
  });
});
