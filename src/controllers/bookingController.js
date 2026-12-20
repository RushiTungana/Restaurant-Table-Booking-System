const Booking = require('../models/Booking');
const { isValidSlot, isValidDate } = require('../utils/bookingRules');

exports.showNew = (req, res) => res.render('new-booking', { title: 'Book a table', error: null });
exports.create = async (req, res) => {
  try {
    const date = req.body.date;
    const time = req.body.time;
    const guests = Number(req.body.guests);
    if (!isValidDate(date) || !isValidSlot(time)) throw new Error('Choose a valid date and one-hour time slot.');
    if (!Number.isInteger(guests) || guests < 1 || guests > 12) throw new Error('Guest count must be between 1 and 12.');
    const existing = await Booking.findOne({ date, time, status: 'CONFIRMED' });
    if (existing) throw new Error('That time slot has just been booked. Please choose another.');
    await Booking.create({ user: req.session.user.id, date, time, guests });
    req.session.flash = { type: 'success', message: 'Your reservation is confirmed!' };
    res.redirect('/dashboard');
  } catch (e) { res.status(400).render('new-booking', { title: 'Book a table', error: e.message }); }
};
exports.cancel = async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.id, user: req.session.user.id });
  if (!booking) return res.status(404).render('error', { title: 'Not found', message: 'Reservation not found.' });
  booking.status = 'CANCELLED'; await booking.save();
  req.session.flash = { type: 'success', message: 'Reservation cancelled.' };
  res.redirect('/dashboard');
};
