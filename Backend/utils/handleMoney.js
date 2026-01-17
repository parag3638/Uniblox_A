function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function calcSubtotal(items) {
  return round2(items.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0));
}

module.exports = { round2, calcSubtotal };
