const Mechanic = require('../models/Mechanic');
const User = require('../models/User');
const { calculateDistance } = require('../utils/distance');

// @desc    Get all mechanics (with filters, search, pagination)
// @route   GET /api/mechanics
// @access  Public
exports.getMechanics = async (req, res, next) => {
  try {
    const {
      search,
      specialization,
      minRating,
      availability,
      lat,
      lng,
      maxDistance,
      page = 1,
      limit = 12,
      sortBy = 'rating',
    } = req.query;

    const query = {};
    if (search) query.$or = [
      { shopName: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
    if (specialization) query.specialization = { $in: specialization.split(',') };
    if (minRating) query.rating = { $gte: Number(minRating) };
    if (availability) query.availability = availability;

    const skip = (Number(page) - 1) * Number(limit);
    const sortMap = {
      rating: { rating: -1 },
      experience: { experience: -1 },
      newest: { createdAt: -1 },
    };

    let mechanics = await Mechanic.find(query)
      .populate('userId', 'name email avatar')
      .sort(sortMap[sortBy] || { rating: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Mechanic.countDocuments(query);

    // Distance filter
    if (lat && lng) {
      mechanics = mechanics.map((m) => {
        const d = calculateDistance(
          Number(lat),
          Number(lng),
          m.location.lat,
          m.location.lng
        );
        return { ...m.toObject(), distance: d };
      });
      if (maxDistance) {
        mechanics = mechanics.filter((m) => m.distance <= Number(maxDistance));
      }
      mechanics.sort((a, b) => (a.distance ?? 1e9) - (b.distance ?? 1e9));
    }

    res.json({
      success: true,
      count: mechanics.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      mechanics,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single mechanic
// @route   GET /api/mechanics/:id
// @access  Public
exports.getMechanic = async (req, res, next) => {
  try {
    const mechanic = await Mechanic.findById(req.params.id).populate(
      'userId',
      'name email avatar phone'
    );
    if (!mechanic) {
      return res.status(404).json({ success: false, message: 'Mechanic not found' });
    }
    res.json({ success: true, mechanic });
  } catch (error) {
    next(error);
  }
};

// @desc    Create mechanic profile
// @route   POST /api/mechanics
// @access  Private (mechanic/admin)
exports.createMechanic = async (req, res, next) => {
  try {
    const existing = await Mechanic.findOne({ userId: req.user._id });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You already have a mechanic profile' });
    }

    const mechanic = await Mechanic.create({ ...req.body, userId: req.user._id });

    // Promote user role to mechanic if they're currently 'user'
    if (req.user.role === 'user') {
      await User.findByIdAndUpdate(req.user._id, { role: 'mechanic' });
    }

    res.status(201).json({ success: true, mechanic });
  } catch (error) {
    next(error);
  }
};

// @desc    Update mechanic profile
// @route   PUT /api/mechanics/:id
// @access  Private (owner/admin)
exports.updateMechanic = async (req, res, next) => {
  try {
    const mechanic = await Mechanic.findById(req.params.id);
    if (!mechanic) {
      return res.status(404).json({ success: false, message: 'Mechanic not found' });
    }

    // Authorization: only owner or admin
    if (mechanic.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const updated = await Mechanic.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    res.json({ success: true, mechanic: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete mechanic profile
// @route   DELETE /api/mechanics/:id
// @access  Private (owner/admin)
exports.deleteMechanic = async (req, res, next) => {
  try {
    const mechanic = await Mechanic.findById(req.params.id);
    if (!mechanic) {
      return res.status(404).json({ success: false, message: 'Mechanic not found' });
    }

    if (mechanic.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await mechanic.deleteOne();
    res.json({ success: true, message: 'Mechanic profile deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's mechanic profile
// @route   GET /api/mechanics/me/profile
// @access  Private
exports.getMyMechanicProfile = async (req, res, next) => {
  try {
    const mechanic = await Mechanic.findOne({ userId: req.user._id });
    res.json({ success: true, mechanic });
  } catch (error) {
    next(error);
  }
};
