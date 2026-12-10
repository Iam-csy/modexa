// All cost maths lives here so controllers stay small
// and the formulas are easy to test.

const TOKENS_PER_PRICE_UNIT = 1000000; // prices are "per 1M tokens"
const DAYS_IN_MONTH = 30;
const DAYS_IN_YEAR = 365;

function calculateCost({ inputPrice, outputPrice, inputTokens, outputTokens, requestsPerDay, days }) {
  // Cost of ONE request
  const inputCost = (inputTokens / TOKENS_PER_PRICE_UNIT) * inputPrice;
  const outputCost = (outputTokens / TOKENS_PER_PRICE_UNIT) * outputPrice;
  const costPerRequest = inputCost + outputCost;

  // Scale it up
  const totalRequests = requestsPerDay * days;
  const dailyCost = costPerRequest * requestsPerDay;

  return {
    perRequest: {
      inputCost,
      outputCost,
      totalCost: costPerRequest,
    },
    totalRequests,
    // Cost for the whole period (requests per day x number of days)
    period: {
      inputCost: inputCost * totalRequests,
      outputCost: outputCost * totalRequests,
      totalCost: costPerRequest * totalRequests,
    },
    dailyCost,
    monthlyCost: dailyCost * DAYS_IN_MONTH,
    yearlyCost: dailyCost * DAYS_IN_YEAR,
  };
}

module.exports = {
  calculateCost,
  DAYS_IN_MONTH,
  DAYS_IN_YEAR,
};
