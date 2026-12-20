const router = require('express').Router();
const bookings = require('../controllers/bookingController');
const { requireAuth } = require('../middleware/auth');
router.get('/new', requireAuth, bookings.showNew);
router.post('/', requireAuth, bookings.create);
router.post('/:id/cancel', requireAuth, bookings.cancel);
module.exports = router;
