require('dotenv').config();
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const path = require('path');
const connectDB = require('./src/config/db');
const pageRoutes = require('./src/routes/pageRoutes');
const authRoutes = require('./src/routes/authRoutes');
const bookingRoutes = require('./src/routes/bookingRoutes');
const apiRoutes = require('./src/routes/apiRoutes');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src/views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const sessionOptions = {
  secret: process.env.SESSION_SECRET || 'development-only-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 1000 * 60 * 60 * 8 }
};
if (process.env.MONGODB_URI) {
  sessionOptions.store = MongoStore.create({ mongoUrl: process.env.MONGODB_URI, collectionName: 'sessions' });
}
app.use(session(sessionOptions));
app.use((req, res, next) => { res.locals.currentUser = req.session.user || null; res.locals.flash = req.session.flash || null; delete req.session.flash; next(); });

app.use('/', pageRoutes);
app.use('/auth', authRoutes);
app.use('/bookings', bookingRoutes);
app.use('/api', apiRoutes);
app.use((req, res) => res.status(404).render('error', { title: 'Page not found', message: 'The page you requested does not exist.' }));
app.use((err, req, res, next) => {
  console.error(err);
  if (req.path.startsWith('/api/')) return res.status(500).json({ error: 'Something went wrong.' });
  res.status(500).render('error', { title: 'Server error', message: 'Something went wrong. Please try again.' });
});

const PORT = process.env.PORT || 3000;
connectDB().then(() => app.listen(PORT, () => console.log(`Restaurant booking app running on port ${PORT}`)))
  .catch(err => { console.error('Database connection failed:', err.message); process.exit(1); });
