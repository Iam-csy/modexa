// Run with: npm run seed
// Reads providers.json and models.json, then fills MongoDB.
// WARNING: it deletes the existing providers, models and price history first.
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Provider = require('../models/Provider');
const Model = require('../models/Model');
const PricingHistory = require('../models/PricingHistory');
const providersData = require('./data/providers.json');
const modelsData = require('./data/models.json');

async function seed() {
  await connectDB();

  await PricingHistory.deleteMany();
  await Model.deleteMany();
  await Provider.deleteMany();

  const providers = await Provider.insertMany(providersData);

  // Map "anthropic" -> its ObjectId so models can reference their provider
  const providerIdBySlug = {};
  providers.forEach((provider) => {
    providerIdBySlug[provider.slug] = provider._id;
  });

  const modelDocs = modelsData.map((item) => {
    const providerId = providerIdBySlug[item.providerSlug];
    if (!providerId) {
      throw new Error(`Unknown providerSlug "${item.providerSlug}" for model "${item.name}"`);
    }
    const { providerSlug, ...modelFields } = item;
    return { ...modelFields, provider: providerId };
  });

  const models = await Model.insertMany(modelDocs);

  // First price history row for every model
  const historyDocs = models.map((model) => ({
    model: model._id,
    inputPrice: model.inputPrice,
    outputPrice: model.outputPrice,
    currency: 'USD',
    recordedAt: model.lastVerifiedAt,
    sourceUrl: model.pricingSourceUrl,
  }));
  await PricingHistory.insertMany(historyDocs);

  console.log(`Seeded ${providers.length} providers, ${models.length} models and ${historyDocs.length} price records.`);
}

seed()
  .catch((error) => {
    console.error(`Seeding failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
