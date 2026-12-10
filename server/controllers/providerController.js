const Provider = require('../models/Provider');
const Model = require('../models/Model');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

// GET /api/providers
// Returns every provider with the list of its models and a model count
const getProviders = asyncHandler(async (req, res) => {
  const [providers, models] = await Promise.all([
    Provider.find().sort({ name: 1 }).lean(),
    Model.find().select('name slug provider inputPrice outputPrice').sort({ name: 1 }).lean(),
  ]);

  const result = providers.map((provider) => {
    const providerModels = models.filter((model) => String(model.provider) === String(provider._id));
    return {
      ...provider,
      modelCount: providerModels.length,
      models: providerModels,
    };
  });

  sendSuccess(res, result, 'Providers fetched successfully');
});

// GET /api/providers/:id
const getProviderById = asyncHandler(async (req, res) => {
  const provider = await Provider.findById(req.params.id).lean();

  if (!provider) {
    res.status(404);
    throw new Error('Provider not found');
  }

  const models = await Model.find({ provider: provider._id }).sort({ name: 1 }).lean();

  sendSuccess(res, { ...provider, modelCount: models.length, models }, 'Provider fetched successfully');
});

module.exports = { getProviders, getProviderById };
