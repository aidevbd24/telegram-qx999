const test = require('node:test');
const assert = require('node:assert/strict');
const { buildMainKeyboard } = require('../src/server');

test('buildMainKeyboard exposes the requested bottom menu buttons', () => {
  const keyboard = buildMainKeyboard();
  const labels = keyboard.keyboard.flat().map((button) => button.text);

  assert.ok(labels.includes('Auto Signal'));
  assert.ok(labels.includes('Admin'));
  assert.ok(labels.includes('Contact'));
  assert.ok(labels.includes('Group'));
});
