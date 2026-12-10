const mongoose = require('mongoose');

const modelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Model name is required'],
      trim: true,
      index: true,
    },
    slug: {
      type: String,
      required: [true, 'Model slug is required'],
      trim: true,
      lowercase: true,
      unique: true,
    },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Provider',
      required: [true, 'Provider is required'],
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    // Not every pricing page publishes the context window, so this can be empty
    contextWindow: {
      type: Number,
      min: [0, 'Context window cannot be negative'],
      default: null,
    },
    // Prices are in USD per 1 million tokens
    inputPrice: {
      type: Number,
      required: [true, 'Input price is required'],
      min: [0, 'Input price cannot be negative'],
    },
    outputPrice: {
      type: Number,
      required: [true, 'Output price is required'],
      min: [0, 'Output price cannot be negative'],
    },
    pricingUnit: {
      type: String,
      default: 'USD per 1M tokens',
    },
    capabilities: {
      type: [String],
      default: [],
      index: true,
    },
    officialModelUrl: {
      type: String,
      required: [true, 'Official model URL is required'],
      trim: true,
    },
    pricingSourceUrl: {
      type: String,
      required: [true, 'Pricing source URL is required'],
      trim: true,
    },
    lastVerifiedAt: {
      type: Date,
      required: [true, 'Last verified date is required'],
    },
    // Short human note about what the price covers (tiers, promos, etc.)
    pricingNote: {
      type: String,
      trim: true,
      default: '',
    },
    // How many times the details page was opened. Used for "most viewed".
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Model', modelSchema);
