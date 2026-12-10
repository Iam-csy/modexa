const mongoose = require('mongoose');

const providerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Provider name is required'],
      trim: true,
      unique: true,
    },
    // unique: true also creates the index we need for slug lookups
    slug: {
      type: String,
      required: [true, 'Provider slug is required'],
      trim: true,
      lowercase: true,
      unique: true,
    },
    description: {
      type: String,
      required: [true, 'Provider description is required'],
      trim: true,
    },
    website: {
      type: String,
      required: [true, 'Provider website is required'],
      trim: true,
    },
    logoUrl: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Provider', providerSchema);
