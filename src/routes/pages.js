const router = require('express').Router();
const Restaurant = require('../models/Restaurant');
const Booking = require('../models/Booking');
router.get('/', async (req,res) => {
  const filter = { isActive: true };
  if (req.query.city) filter.city = req.query.city;
  if (req.query.q) filter.$or = [{name:new RegExp(req.query.q,'i')},{cuisine:new RegExp(req.query.q,'i')},{area:new RegExp(req.query.q,'i')}];
  const restaurants = await Restaurant.find(filter).sort({rating:-1});
  res.render('home', { title:'Find your table', restaurants, selectedCity:req.query.city || '', search:req.query.q || '' });
});
router.get('/restaurants/:id', async (req,res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant || !restaurant.isActive) return res.status(404).render('error',{title:'Restaurant unavailable',message:'This restaurant listing is not available.'});
  res.render('restaurant',{title:restaurant.name,restaurant});
});
router.get('/dashboard', require('../middleware/auth').requireLogin, async (req,res) => {
  const bookings = await Booking.find({user:req.session.user.id}).populate('restaurant').sort({createdAt:-1});
  res.render('dashboard',{title:'My reservations',bookings});
});
router.get('/health', (req,res) => res.json({ok:true,service:'restaurant-table-booking-system'}));
module.exports = router;
