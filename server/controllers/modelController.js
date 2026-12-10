const mongoose = require('mongoose');
const Model = require('../models/Model');
const Provider = require('../models/Provider');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, buildPagination } = require('../utils/apiResponse');

const DEFAULT_LIMIT = 6;

// Users type this into the search box, so we escape it before using it in a regex
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// The provider filter accepts either a slug ("anthropic") or an id
async function findProviderId(value) {
  if (mongoose.isObjectIdOrHexString(value)) {
    return value;
  }
  const provider = await Provider.findOne({ slug: value.toLowerCase() }).select('_id');
  return provider ? provider._id : null;
}

// GET /api/models
const getModels = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || DEFAULT_LIMIT;
  const { search, provider, capability, sort = 'name', order = 'asc' } = req.query;

  const filter = {};

  if (search) {
    filter.name = { $regex: escapeRegex(search), $options: 'i' };
  }

  if (capability) {
    filter.capabilities = capability;
  }

  if (provider) {
    const providerId = await findProviderId(provider);
    if (!providerId) {
      // Unknown provider means no results, not an error
      return sendSuccess(res, [], 'Models fetched successfully', 200, {
        pagination: buildPagination(0, page, limit),
      });
    }
    filter.provider = providerId;
  }

  const sortOptions = { [sort]: order === 'desc' ? -1 : 1 };
  if (sort !== 'name') {
    sortOptions.name = 1; // keeps the order stable when prices are equal
  }

  const [models, total] = await Promise.all([
    Model.find(filter)
      .populate('provider', 'name slug website')
      .sort(sortOptions)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Model.countDocuments(filter),
  ]);

  sendSuccess(res, models, 'Models fetched successfully', 200, {
    pagination: buildPagination(total, page, limit),
  });
});

// GET /api/models/capabilities  (used to fill the filter dropdown)
const getCapabilities = asyncHandler(async (req, res) => {
  const capabilities = await Model.distinct('capabilities');
  capabilities.sort();
  sendSuccess(res, capabilities, 'Capabilities fetched successfully');
});

// GET /api/models/:id
const getModelById = asyncHandler(async (req, res) => {
  // $inc adds 1 to views every time the details page is opened
  const model = await Model.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true })
    .populate('provider', 'name slug description website')
    .lean();

  if (!model) {
    res.status(404);
    throw new Error('Model not found');
  }

  sendSuccess(res, model, 'Model fetched successfully');
});

// GET /api/models/compare?ids=id1,id2
const compareModels = asyncHandler(async (req, res) => {
  const ids = String(req.query.ids).split(',');

  const models = await Model.find({ _id: { $in: ids } })
    .populate('provider', 'name slug website')
    .lean();

  if (models.length !== ids.length) {
    res.status(404);
    throw new Error('One or more models were not found');
  }

  // Keep the same order the user picked them in
  const orderedModels = ids.map((id) => models.find((model) => String(model._id) === id));

  sendSuccess(res, orderedModels, 'Models fetched successfully');
});

module.exports = { getModels, getCapabilities, getModelById, compareModels };
