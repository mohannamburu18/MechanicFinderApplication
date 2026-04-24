const Review = require('../models/Review');

// @desc    Create review
// @route   POST /api/reviews
// @access  Private
exports.createReview = async (req, res, next) => {
  try {
    const { mechanicId, rating, comment } = req.body;
    if (!mechanicId || !rating || !comment) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const existing = await Review.findOne({ userId: req.user._id, mechanicId });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You already reviewed this mechanic' });
    }

    const review = await Review.create({
      userId: req.user._id,
      mechanicId,
      rating,
      comment,
    });

    const populated = await review.populate('userId', 'name avatar');
    res.status(201).json({ success: true, review: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for a mechanic
// @route   GET /api/reviews/:mechanicId
// @access  Public
exports.getMechanicReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ mechanicId: req.params.mechanicId })
      .populate('userId', 'name avatar')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: reviews.length, reviews });
  } catch (error) {
    next(error);
  }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private (owner)
exports.updateReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }
    if (review.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    review.rating = req.body.rating ?? review.rating;
    review.comment = req.body.comment ?? review.comment;
    await review.save();

    res.json({ success: true, review });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private (owner/admin)
exports.deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }
    if (review.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await Review.findOneAndDelete({ _id: req.params.id });
    res.json({ success: true, message: 'Review deleted' });
  } catch (error) {
    next(error);
  }
};
