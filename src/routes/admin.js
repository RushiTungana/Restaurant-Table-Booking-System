const router=require('express').Router();
const {requireAdmin}=require('../middleware/auth');
const Booking=require('../models/Booking');
const User=require('../models/User');
const Restaurant=require('../models/Restaurant');
router.use(requireAdmin);
router.get('/',async(req,res)=>{
 const [totalBookings,pending,confirmed,customers,restaurants,recent]=await Promise.all([
  Booking.countDocuments(),Booking.countDocuments({status:'Pending'}),Booking.countDocuments({status:'Confirmed'}),
  User.countDocuments({role:'customer'}),Restaurant.countDocuments(),Booking.find().populate('user restaurant').sort({createdAt:-1}).limit(8)
 ]);
 res.render('admin/dashboard',{title:'Admin dashboard',stats:{totalBookings,pending,confirmed,customers,restaurants},recent});
});
router.get('/bookings',async(req,res)=>{const bookings=await Booking.find().populate('user restaurant').sort({createdAt:-1});res.render('admin/bookings',{title:'Manage bookings',bookings});});
router.post('/bookings/:id/status',async(req,res)=>{const allowed=['Pending','Confirmed','Completed','Cancelled'];if(allowed.includes(req.body.status))await Booking.findByIdAndUpdate(req.params.id,{status:req.body.status});res.redirect('/admin/bookings');});
router.get('/restaurants',async(req,res)=>{const restaurants=await Restaurant.find().sort({city:1,name:1});res.render('admin/restaurants',{title:'Manage restaurants',restaurants});});
router.post('/restaurants',async(req,res)=>{
 const {name,city,area,cuisine,description,capacity}=req.body;
 if(name&&city&&area&&cuisine)await Restaurant.create({name,city,area,cuisine,description,capacity:Math.max(4,+capacity||30)});
 res.redirect('/admin/restaurants');
});
router.post('/restaurants/:id/toggle',async(req,res)=>{const r=await Restaurant.findById(req.params.id);if(r){r.isActive=!r.isActive;await r.save();}res.redirect('/admin/restaurants');});
router.get('/customers',async(req,res)=>{const customers=await User.find({role:'customer'}).select('name email createdAt').sort({createdAt:-1});res.render('admin/customers',{title:'Customers',customers});});
module.exports=router;
