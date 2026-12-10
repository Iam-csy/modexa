const Model = require('../models/Model');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const { calculateCost, DAYS_IN_MONTH, DAYS_IN_YEAR } = require('../services/costCalculator');

// Small helper: the "model" part we send back with every result
function describeModel(model) {
  return {
    id: String(model._id),
    name: model.name,
    provider: model.provider ? model.provider.name : '',
    inputPrice: model.inputPrice,
    outputPrice: model.outputPrice,
  };
}

// POST /api/simulator/calculate
const calculate = asyncHandler(async (req, res) => {
  const { modelId, inputTokens, outputTokens, requestsPerDay, days } = req.body;

  const model = await Model.findById(modelId).populate('provider', 'name').lean();
  if (!model) {
    res.status(404);
    throw new Error('Model not found');
  }

  const cost = calculateCost({
    inputPrice: model.inputPrice,
    outputPrice: model.outputPrice,
    inputTokens,
    outputTokens,
    requestsPerDay,
    days,
  });

  sendSuccess(
    res,
    {
      model: describeModel(model),
      workload: { inputTokens, outputTokens, requestsPerDay, days },
      assumptions: { daysInMonth: DAYS_IN_MONTH, daysInYear: DAYS_IN_YEAR },
      ...cost,
    },
    'Cost calculated successfully'
  );
});

// POST /api/simulator/compare
const compareCosts = asyncHandler(async (req, res) => {
  const { modelIds, inputTokens, outputTokens, requestsPerDay, days } = req.body;

  const models = await Model.find({ _id: { $in: modelIds } })
    .populate('provider', 'name')
    .lean();

  if (models.length !== modelIds.length) {
    res.status(404);
    throw new Error('One or more models were not found');
  }

  const results = models.map((model) => ({
    model: describeModel(model),
    ...calculateCost({
      inputPrice: model.inputPrice,
      outputPrice: model.outputPrice,
      inputTokens,
      outputTokens,
      requestsPerDay,
      days,
    }),
  }));

  // Cheapest first
  results.sort((a, b) => a.period.totalCost - b.period.totalCost);
  results.forEach((result, index) => {
    result.isCheapest = index === 0;
  });

  sendSuccess(
    res,
    {
      workload: { inputTokens, outputTokens, requestsPerDay, days },
      assumptions: { daysInMonth: DAYS_IN_MONTH, daysInYear: DAYS_IN_YEAR },
      cheapestModelId: results[0].model.id,
      results,
    },
    'Costs compared successfully'
  );
});

module.exports = { calculate, compareCosts };
