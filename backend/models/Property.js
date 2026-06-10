const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    address: {
      type: String,
      required: true,
      trim: true
    },
    city: {
      type: String,
      required: true,
      trim: true
    },
    price: {
      type: Number,
      required: true,
      min: 100000
    },
    pricePeriod: {
      type: String,
      enum: ['week', 'month', 'year'],
      default: 'month'
    },
    propertyType: {
      type: String,
      enum: ['house', 'apartment', 'room', 'studio'],
      default: 'house'
    },
    bedrooms: {
      type: Number,
      default: 1,
      min: 0
    },
    bathrooms: {
      type: Number,
      default: 1,
      min: 0
    },
    amenities: {
      type: [String],
      default: []
    },
    images: [
      {
        url: String,
        fileName: String,
        uploadedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],
    virtualTourImages: [
      {
        url: String,
        fileName: String,
        uploadedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],
    status: {
      type: String,
      enum: ['available', 'reserved', 'booked'],
      default: 'available'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Property', propertySchema);
