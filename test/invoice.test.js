const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function line(id, name, price, qty, hsn, gstRate) {
  return { id, name, sku: `SKU-${id}`, price, qty, hsn, gstRate };
}

const cases = [
  {
    name: 'CURRENT BEHAVIOUR: #1001 mixed 5% and 12% no coupon',
    order: {
      id: 1001,
      coupon: '',
      items: [
        line(1, 'Indrayani Basmati Rice 5kg', 640, 1, '1006', 5),
        line(6, 'A2 Gir Cow Ghee 500ml', 450, 1, '0405', 12)
      ]
    },
    invoice: { subtotal: 1090, discount: 0, tax: 86, cgst: 43, sgst: 43, total: 1176, rates: [5, 12], lineTaxes: [32, 54] },
    checkout: { subtotal: 1090, discount: 0, tax: 86, total: 1176 }
  },
  {
    name: 'REGRESSION: #1002 SAVE10 below coupon cap',
    order: {
      id: 1002,
      coupon: 'SAVE10',
      items: [
        line(1, 'Indrayani Basmati Rice 5kg', 640, 1, '1006', 5),
        line(6, 'A2 Gir Cow Ghee 500ml', 450, 1, '0405', 12)
      ]
    },
    invoice: { subtotal: 1090, discount: 109, tax: 77.4, cgst: 38.7, sgst: 38.7, total: 1058.4, rates: [5, 12], lineTaxes: [28.8, 48.6] },
    checkout: { subtotal: 1090, discount: 109, tax: 77.4, total: 1058.4 }
  },
  {
    name: 'REGRESSION: #1004 SAVE10 on ₹2,240 exceeds coupon cap',
    order: {
      id: 1004,
      coupon: 'SAVE10',
      items: [line(5, 'Cold-Pressed Groundnut Oil 5L', 1120, 2, '1508', 5)]
    },
    invoice: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5, rates: [5], lineTaxes: [104.5] },
    checkout: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1008 all 18% no coupon',
    order: {
      id: 1008,
      coupon: '',
      items: [
        line(8, 'Assam CTC Masala Chai 250g', 140, 1, '0902', 18),
        line(9, 'Filter Coffee Decoction Blend 500g', 310, 1, '0901', 18),
        line(12, 'Kokum Sherbet Concentrate 750ml', 180, 1, '2106', 18)
      ]
    },
    invoice: { subtotal: 630, discount: 0, tax: 113.4, cgst: 56.7, sgst: 56.7, total: 743.4, rates: [18, 18, 18], lineTaxes: [25.2, 55.8, 32.4] },
    checkout: { subtotal: 630, discount: 0, tax: 113.4, total: 743.4 }
  }
];

for (const scenario of cases) {
  test(scenario.name, () => {
    const orderFigures = invoice.computeInvoiceFigures(scenario.order);
    const checkoutFigures = pricing.computeTotals(scenario.order.items, scenario.order.coupon);

    assert.deepEqual(
      {
        subtotal: orderFigures.subtotal,
        discount: orderFigures.discount,
        tax: orderFigures.tax,
        cgst: orderFigures.cgst,
        sgst: orderFigures.sgst,
        total: orderFigures.total,
        rates: orderFigures.rows.map((row) => row.gstPercent),
        lineTaxes: orderFigures.rows.map((row) => row.lineTax)
      },
      scenario.invoice
    );
    assert.deepEqual(
      {
        subtotal: checkoutFigures.subtotal,
        discount: checkoutFigures.discount,
        tax: checkoutFigures.tax,
        total: checkoutFigures.total
      },
      scenario.checkout
    );
  });
}

test('invoice figures match checkout HSN slabs, capped discount, and totals', () => {
  for (const scenario of cases) {
    const orderFigures = invoice.computeInvoiceFigures(scenario.order);
    const checkoutFigures = pricing.computeTotals(scenario.order.items, scenario.order.coupon);

    assert.deepEqual(
      {
        subtotal: orderFigures.subtotal,
        discount: orderFigures.discount,
        tax: orderFigures.tax,
        cgst: orderFigures.cgst,
        sgst: orderFigures.sgst,
        total: orderFigures.total,
        rates: orderFigures.rows.map((row) => row.gstPercent),
        lineTaxes: orderFigures.rows.map((row) => row.lineTax)
      },
      {
        subtotal: checkoutFigures.subtotal,
        discount: checkoutFigures.discount,
        tax: checkoutFigures.tax,
        cgst: checkoutFigures.cgst,
        sgst: checkoutFigures.sgst,
        total: checkoutFigures.total,
        rates: checkoutFigures.lines.map((row) => row.gstPercent),
        lineTaxes: checkoutFigures.lines.map((row) => row.tax)
      },
      scenario.name
    );
  }
});
