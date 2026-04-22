const Registration = require('../models/Registration');
const Event = require('../models/Event');

// @desc    Register user for an event
// @route   POST /api/registrations/:eventId
// @access  Private/User
exports.registerForEvent = async (req, res) => {
  try {
    const eventId = req.params.eventId;
    
    // Check if event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if user already registered
    const existingRegistration = await Registration.findOne({
      user: req.user.id,
      event: eventId
    });

    if (existingRegistration) {
      return res.status(400).json({ message: 'You are already registered for this event' });
    }

    const registration = await Registration.create({
      user: req.user.id,
      event: eventId
    });

    res.status(201).json({
      success: true,
      data: registration
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// @desc    Unregister from an event
// @route   DELETE /api/registrations/:eventId
// @access  Private/User
exports.unregisterFromEvent = async (req, res) => {
  try {
    const registration = await Registration.findOne({
      user: req.user.id,
      event: req.params.eventId
    });

    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    await registration.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// @desc    Get user's registered events
// @route   GET /api/registrations/my-events
// @access  Private
exports.getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ user: req.user.id }).populate('event');

    res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// @desc    Get participants for an event
// @route   GET /api/registrations/event/:eventId
// @access  Private/Admin
exports.getEventParticipants = async (req, res) => {
  try {
    const registrations = await Registration.find({ event: req.params.eventId })
      .populate('user', 'name email');

    res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
