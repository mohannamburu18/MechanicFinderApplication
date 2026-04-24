const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    mechanicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mechanic',
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
  },
  { timestamps: true }
);

// Prevent duplicate reviews by same user on same mechanic
reviewSchema.index({ userId: 1, mechanicId: 1 }, { unique: true });

// Recalculate mechanic avg rating after save / remove
reviewSchema.statics.calcAverageRating = async function (mechanicId) {
  const result = await this.aggregate([
    { $match: { mechanicId: new mongoose.Types.ObjectId(mechanicId) } },
    {
      $group: {
        _id: '$mechanicId',
        avg: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  const Mechanic = mongoose.model('Mechanic');
  if (result.length > 0) {
    await Mechanic.findByIdAndUpdate(mechanicId, {
      rating: Math.round(result[0].avg * 10) / 10,
      totalReviews: result[0].count,
    });
  } else {
    await Mechanic.findByIdAndUpdate(mechanicId, { rating: 0, totalReviews: 0 });
  }
};

reviewSchema.post('save', function () {
  this.constructor.calcAverageRating(this.mechanicId);
});

reviewSchema.post('findOneAndDelete', function (doc) {
  if (doc) doc.constructor.calcAverageRating(doc.mechanicId);
});

module.exports = mongoose.model('Review', reviewSchema);
