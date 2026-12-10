const test = require('node:test');
const assert = require('node:assert');
const { calculateCost } = require('../services/costCalculator');

// Prices are per 1 million tokens
test('calculates cost for one request', () => {
  const result = calculateCost({
    inputPrice: 2,
    outputPrice: 10,
    inputTokens: 1000000,
    outputTokens: 500000,
    requestsPerDay: 1,
    days: 1,
  });

  assert.strictEqual(result.perRequest.inputCost, 2);
  assert.strictEqual(result.perRequest.outputCost, 5);
  assert.strictEqual(result.perRequest.totalCost, 7);
});

test('scales by requests per day and days', () => {
  const result = calculateCost({
    inputPrice: 1,
    outputPrice: 5,
    inputTokens: 2000,
    outputTokens: 1000,
    requestsPerDay: 100,
    days: 10,
  });

  // per request: 0.002 + 0.005 = 0.007
  assert.ok(Math.abs(result.perRequest.totalCost - 0.007) < 1e-12);
  assert.strictEqual(result.totalRequests, 1000);
  assert.ok(Math.abs(result.period.totalCost - 7) < 1e-9);
  assert.ok(Math.abs(result.dailyCost - 0.7) < 1e-9);
  assert.ok(Math.abs(result.monthlyCost - 21) < 1e-9);
  assert.ok(Math.abs(result.yearlyCost - 255.5) < 1e-9);
});

test('zero tokens cost nothing', () => {
  const result = calculateCost({
    inputPrice: 8,
    outputPrice: 40,
    inputTokens: 0,
    outputTokens: 0,
    requestsPerDay: 500,
    days: 30,
  });
  assert.strictEqual(result.period.totalCost, 0);
});
