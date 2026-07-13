const test = require('node:test');
const assert = require('node:assert/strict');
const { generateSignal } = require('../src/signalGenerator');

test('generateSignal returns a Quotex-style signal with valid timeframe', () => {
  const signal = generateSignal();

  assert.match(signal.message, /QUOTEX AUTO SIGNAL/);
  assert.ok(['M1', 'M2', 'M3'].includes(signal.timeframe));
  assert.ok(['BUY', 'SELL'].includes(signal.direction));
  assert.ok(signal.market.length > 0);
  assert.ok(Number(signal.entry) > 0);
  assert.ok(Number(signal.takeProfit) > 0);
  assert.ok(Number(signal.stopLoss) > 0);
});
