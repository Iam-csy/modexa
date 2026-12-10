const Model = require('../models/Model');
const Provider = require('../models/Provider');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const LIST_SIZE = 5;

// GET /api/analytics/overview
const getOverview = asyncHandler(async (req, res) => {
  const [totalModels, totalProviders, averages, recentlyAdded, mostViewed] = await Promise.all([
    Model.countDocuments(),
    Provider.countDocuments(),
    Model.aggregate([
      {
        $group: {
          _id: null,
          averageInputPrice: { $avg: '$inputPrice' },
          averageOutputPrice: { $avg: '$outputPrice' },
        },
      },
    ]),
    Model.find()
      .populate('provider', 'name')
      .sort({ createdAt: -1, name: 1 })
      .limit(LIST_SIZE)
      .select('name provider inputPrice outputPrice createdAt')
      .lean(),
    // Only models that were opened at least once
    Model.find({ views: { $gt: 0 } })
      .populate('provider', 'name')
      .sort({ views: -1, name: 1 })
      .limit(LIST_SIZE)
      .select('name provider views inputPrice outputPrice')
      .lean(),
  ]);

  const averageData = averages[0] || { averageInputPrice: 0, averageOutputPrice: 0 };

  sendSuccess(
    res,
    {
      totalModels,
      totalProviders,
      averageInputPrice: averageData.averageInputPrice,
      averageOutputPrice: averageData.averageOutputPrice,
      recentlyAdded,
      mostViewed,
    },
    'Overview fetched successfully'
  );
});

// GET /api/analytics/pricing  (data for the pricing chart)
const getPricing = asyncHandler(async (req, res) => {
  const models = await Model.find()
    .populate('provider', 'name')
    .select('name provider inputPrice outputPrice')
    .sort({ outputPrice: -1, name: 1 })
    .lean();

  const data = models.map((model) => ({
    id: model._id,
    name: model.name,
    provider: model.provider ? model.provider.name : '',
    inputPrice: model.inputPrice,
    outputPrice: model.outputPrice,
  }));

  sendSuccess(res, data, 'Pricing data fetched successfully');
});

module.exports = { getOverview, getPricing };
