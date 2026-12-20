const router = require('express').Router();
const api = require('../controllers/apiController');
router.get('/availability', api.availability);
router.post('/bookings', api.createBooking);
router.get('/bookings', api.myBookings);
module.exports = router;
