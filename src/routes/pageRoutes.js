const router = require('express').Router();
const pages = require('../controllers/pageController');
const { requireAuth } = require('../middleware/auth');
router.get('/', pages.home);
router.get('/dashboard', requireAuth, pages.dashboard);
module.exports = router;
