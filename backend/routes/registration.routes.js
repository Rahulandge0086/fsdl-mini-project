const express = require('express');
const {
  registerForEvent,
  unregisterFromEvent,
  getMyRegistrations,
  getEventParticipants
} = require('../controllers/registration.controller');

const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

const router = express.Router();

router.post('/:eventId', protect, authorize('user'), registerForEvent);
router.delete('/:eventId', protect, authorize('user'), unregisterFromEvent);
router.get('/my-events', protect, getMyRegistrations);
router.get('/event/:eventId', protect, authorize('admin'), getEventParticipants);

module.exports = router;
