const Booking = require('../models/Booking');
const { isValidDate, isValidSlot } = require('../utils/bookingRules');

exports.availability = async (req, res) => {
  const { date, time } = req.query;
  if (!isValidDate(date) || (time && !isValidSlot(time))) return res.status(400).json({ error: 'Invalid date or time.' });
  const query = { date, status: 'CONFIRMED' };
  if (time) query.time = time;
  const booked = await Booking.find(query).select('time -_id');
  const bookedTimes = booked.map(b => b.time);
  const slots = ['12:00','13:00','14:00','18:00','19:00','20:00','21:00'];
  res.json({ date, available: slots.filter(s => !bookedTimes.includes(s)), booked: bookedTimes });
};
exports.createBooking = async (req, res) => {
  const { date, time, guests } = req.body;
  if (!req.session.user) return res.status(401).json({ error: 'Authentication required.' });
  if (!isValidDate(date) || !isValidSlot(time) || !Number.isInteger(Number(guests)) || guests < 1 || guests > 12)
    return res.status(400).json({ error: 'Invalid booking details.' });
  const existing = await Booking.findOne({ date, time, status: 'CONFIRMED' });
  if (existing) return res.status(409).json({ error: 'Time slot is unavailable.' });
  const booking = await Booking.create({ user: req.session.user.id, date, time, guests });
  res.status(201).json({ message: 'Booking confirmed.', booking });
};
exports.myBookings = async (req, res) => {
  if (!req.session.user) return res.status(401).json({ error: 'Authentication required.' });
  const bookings = await Booking.find({ user: req.session.user.id }).sort({ date: 1, time: 1 });
  res.json({ bookings });
};
