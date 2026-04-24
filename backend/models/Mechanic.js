const mongoose = require('mongoose');

const mechanicSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    shopName: {
      type: String,
      required: [true, 'Shop name is required'],
      trim: true,
    },
    specialization: {
      type: [String],
      enum: ['bike', 'car', 'truck', 'bus', 'auto'],
      default: ['car'],
    },
    experience: {
      type: Number,
      default: 0,
      min: 0,
    },
    description: {
      type: String,
      default: '',
    },
    phone: {
      type: String,
      required: true,
    },
    location: {
      address: { type: String, required: true },
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    availability: {
      type: String,
      enum: ['available', 'busy', 'offline'],
      default: 'available',
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    images: [
      {
        url: String,
        public_id: String,
      },
    ],
    services: {
      type: [String],
      default: [],
    },
    priceRange: {
      type: String,
      default: '₹₹',
    },
    workingHours: {
      open: { type: String, default: '09:00' },
      close: { type: String, default: '20:00' },
    },
    verified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Text index for search
mechanicSchema.index({ shopName: 'text', description: 'text' });

module.exports = mongoose.model('Mechanic', mechanicSchema);
