const Booking = require('../models/Booking');
const Mechanic = require('../models/Mechanic');
const Notification = require('../models/Notification');

// @desc    Create booking
// @route   POST /api/bookings
// @access  Private (user)
exports.createBooking = async (req, res, next) => {
  try {
    const { mechanicId, date, serviceType, vehicleType, notes, price } = req.body;
    if (!mechanicId || !date || !serviceType || !vehicleType) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const mechanic = await Mechanic.findById(mechanicId);
    if (!mechanic) {
      return res.status(404).json({ success: false, message: 'Mechanic not found' });
    }

    const booking = await Booking.create({
      userId: req.user._id,
      mechanicId,
      date,
      serviceType,
      vehicleType,
      notes,
      price,
    });

    // Notify mechanic
    await Notification.create({
      userId: mechanic.userId,
      title: 'New Booking',
      message: `${req.user.name} booked a ${serviceType} service for ${vehicleType}`,
      type: 'booking',
      link: `/mechanic/bookings`,
    });

    res.status(201).json({ success: true, booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's bookings
// @route   GET /api/bookings/user
// @access  Private
exports.getUserBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate({
        path: 'mechanicId',
        populate: { path: 'userId', select: 'name phone' },
      })
      .sort({ createdAt: -1 });
    res.json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    next(error);
  }
};

// @desc    Get mechanic's bookings
// @route   GET /api/bookings/mechanic
// @access  Private (mechanic)
exports.getMechanicBookings = async (req, res, next) => {
  try {
    const mechanic = await Mechanic.findOne({ userId: req.user._id });
    if (!mechanic) {
      return res.status(404).json({ success: false, message: 'Mechanic profile not found' });
    }
    const bookings = await Booking.find({ mechanicId: mechanic._id })
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    next(error);
  }
};

// @desc    Update booking status
// @route   PUT /api/bookings/:id
// @access  Private
exports.updateBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('mechanicId');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const isOwner = booking.userId.toString() === req.user._id.toString();
    const isMechanic =
      booking.mechanicId &&
      booking.mechanicId.userId.toString() === req.user._id.toString();

    if (!isOwner && !isMechanic && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (req.body.status) booking.status = req.body.status;
    if (req.body.date) booking.date = req.body.date;
    if (req.body.price !== undefined) booking.price = req.body.price;
    await booking.save();

    // Notify user of status change
    await Notification.create({
      userId: booking.userId,
      title: 'Booking Update',
      message: `Your booking is now ${booking.status}`,
      type: 'booking',
      link: '/bookings',
    });

    res.json({ success: true, booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete/cancel booking
// @route   DELETE /api/bookings/:id
// @access  Private
exports.deleteBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    if (booking.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await booking.deleteOne();
    res.json({ success: true, message: 'Booking deleted' });
  } catch (error) {
    next(error);
  }
};
