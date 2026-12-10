const mongoose = require('mongoose');

// One row every time we record a price for a model.
// The seed script writes the first row for each model.
const pricingHistorySchema = new mongoose.Schema({
  model: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Model',
    required: true,
  },
  inputPrice: {
    type: Number,
    required: true,
    min: 0,
  },
  outputPrice: {
    type: Number,
    required: true,
    min: 0,
  },
  currency: {
    type: String,
    default: 'USD',
  },
  recordedAt: {
    type: Date,
    default: Date.now,
  },
  sourceUrl: {
    type: String,
    required: true,
    trim: true,
  },
});

// Lets us quickly fetch the latest prices of one model
pricingHistorySchema.index({ model: 1, recordedAt: -1 });

module.exports = mongoose.model('PricingHistory', pricingHistorySchema);
