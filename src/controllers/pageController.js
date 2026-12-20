const Booking = require('../models/Booking');
exports.home = (req, res) => res.render('home', { title: 'Reserve your table' });
exports.dashboard = async (req, res) => {
  const bookings = await Booking.find({ user: req.session.user.id }).sort({ date: 1, time: 1 });
  res.render('dashboard', { title: 'My reservations', bookings });
};
