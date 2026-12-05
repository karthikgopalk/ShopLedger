const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function line(id, name, price, qty, hsn) {
  // Omit gstRate so these cases exercise the HSN slab lookup itself.
  return { id, name, sku: `SKU-${id}`, price, qty, hsn };
}

const cases = [
  {
    name: 'calculates mixed 5% and 12% HSN slabs without a coupon',
    order: {
      id: 1001,
      coupon: '',
      items: [
        line(1, 'Indrayani Basmati Rice 5kg', 640, 1, '1006'),
        line(6, 'A2 Gir Cow Ghee 500ml', 450, 1, '0405')
      ]
    },
    invoice: { subtotal: 1090, discount: 0, tax: 86, cgst: 43, sgst: 43, total: 1176, rates: [5, 12], lineTaxes: [32, 54] },
    checkout: { subtotal: 1090, discount: 0, tax: 86, total: 1176 }
  },
  {
    name: 'apportions a coupon discount before calculating mixed-slab GST',
    order: {
      id: 1002,
      coupon: 'SAVE10',
      items: [
        line(1, 'Indrayani Basmati Rice 5kg', 640, 1, '1006'),
        line(6, 'A2 Gir Cow Ghee 500ml', 450, 1, '0405')
      ]
    },
    invoice: { subtotal: 1090, discount: 109, tax: 77.4, cgst: 38.7, sgst: 38.7, total: 1058.4, rates: [5, 12], lineTaxes: [28.8, 48.6] },
    checkout: { subtotal: 1090, discount: 109, tax: 77.4, total: 1058.4 }
  },
  {
    name: 'caps SAVE10 discount on a high-value basket',
    order: {
      id: 1004,
      coupon: 'SAVE10',
      items: [line(5, 'Cold-Pressed Groundnut Oil 5L', 1120, 2, '1508')]
    },
    invoice: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5, rates: [5], lineTaxes: [104.5] },
    checkout: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 }
  },
  {
    name: 'calculates 18% HSN slabs for every line in a basket',
    order: {
      id: 1008,
      coupon: '',
      items: [
        line(8, 'Assam CTC Masala Chai 250g', 140, 1, '0902'),
        line(9, 'Filter Coffee Decoction Blend 500g', 310, 1, '0901'),
        line(12, 'Kokum Sherbet Concentrate 750ml', 180, 1, '2106')
      ]
    },
    invoice: { subtotal: 630, discount: 0, tax: 113.4, cgst: 56.7, sgst: 56.7, total: 743.4, rates: [18, 18, 18], lineTaxes: [25.2, 55.8, 32.4] },
    checkout: { subtotal: 630, discount: 0, tax: 113.4, total: 743.4 }
  }
];

for (const scenario of cases) {
  test(scenario.name, () => {
    const invoiceFigures = invoice.computeInvoiceFigures(scenario.order);
    const checkoutFigures = pricing.computeTotals(scenario.order.items, scenario.order.coupon);

    assert.deepEqual(
      {
        subtotal: invoiceFigures.subtotal,
        discount: invoiceFigures.discount,
        tax: invoiceFigures.tax,
        cgst: invoiceFigures.cgst,
        sgst: invoiceFigures.sgst,
        total: invoiceFigures.total,
        rates: invoiceFigures.rows.map((row) => row.gstPercent),
        lineTaxes: invoiceFigures.rows.map((row) => row.lineTax)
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
