const bcrypt = require('bcryptjs');
const User = require('../models/User');

exports.showRegister = (req, res) => res.render('register', { title: 'Create account', error: null });
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || name.trim().length < 2) throw new Error('Please enter your name.');
    if (!/^\S+@\S+\.\S+$/.test(email || '')) throw new Error('Enter a valid email address.');
    if (!password || password.length < 8) throw new Error('Password must contain at least 8 characters.');
    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) throw new Error('An account with this email already exists.');
    const user = await User.create({ name: name.trim(), email, passwordHash: await bcrypt.hash(password, 12) });
    req.session.user = { id: user._id.toString(), name: user.name, email: user.email };
    res.redirect('/bookings/new');
  } catch (e) { res.status(400).render('register', { title: 'Create account', error: e.message }); }
};
exports.showLogin = (req, res) => res.render('login', { title: 'Login', error: null });
exports.login = async (req, res) => {
  const user = await User.findOne({ email: (req.body.email || '').toLowerCase().trim() });
  if (!user || !(await bcrypt.compare(req.body.password || '', user.passwordHash)))
    return res.status(401).render('login', { title: 'Login', error: 'Invalid email or password.' });
  req.session.regenerate(err => {
    if (err) return res.status(500).render('login', { title: 'Login', error: 'Could not start your session.' });
    req.session.user = { id: user._id.toString(), name: user.name, email: user.email };
    res.redirect('/dashboard');
  });
};
exports.logout = (req, res) => req.session.destroy(() => res.redirect('/'));
