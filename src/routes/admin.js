const router=require('express').Router(),{requireAdmin}=require('../middleware/auth');
const Booking=require('../models/Booking'),User=require('../models/User'),Restaurant=require('../models/Restaurant'),MenuItem=require('../models/MenuItem'),Review=require('../models/Review');
router.use(requireAdmin);
router.get('/',async(req,res)=>{
 const today=new Date().toISOString().slice(0,10);
 const [totalBookings,todayBookings,pending,confirmed,completed,cancelled,customers,restaurants,recent,occupied]=await Promise.all([
 Booking.countDocuments(),Booking.countDocuments({bookingDate:today}),Booking.countDocuments({status:'Pending'}),Booking.countDocuments({status:'Confirmed'}),Booking.countDocuments({status:'Completed'}),Booking.countDocuments({status:'Cancelled'}),User.countDocuments({role:'customer'}),Restaurant.countDocuments(),Booking.find().populate('user restaurant').sort({createdAt:-1}).limit(10),Booking.countDocuments({status:{$in:['Confirmed','Checked In','Seated']},bookingDate:today})]);
 res.render('admin/dashboard',{title:'Admin dashboard',stats:{totalBookings,todayBookings,pending,confirmed,completed,cancelled,customers,restaurants,occupied},recent});
});
router.get('/bookings',async(req,res)=>{const filter={};if(req.query.status)filter.status=req.query.status;if(req.query.q)filter.bookingCode=new RegExp(req.query.q,'i');const bookings=await Booking.find(filter).populate('user restaurant').sort({createdAt:-1});res.render('admin/bookings',{title:'Manage bookings',bookings});});
router.post('/bookings/:id/status',async(req,res)=>{const allowed=['Pending','Confirmed','Awaiting Approval','Checked In','Seated','Completed','Cancelled','No Show'];if(allowed.includes(req.body.status))await Booking.findByIdAndUpdate(req.params.id,{status:req.body.status});res.redirect('/admin/bookings');});
router.get('/restaurants',async(req,res)=>{const restaurants=await Restaurant.find().sort({city:1,name:1});res.render('admin/restaurants',{title:'Manage restaurants',restaurants});});
router.post('/restaurants',async(req,res)=>{const {name,city,area,cuisine,description,capacity}=req.body;if(name&&city&&area&&cuisine)await Restaurant.create({name,city,area,cuisine,description,capacity:Math.max(4,+capacity||30)});res.redirect('/admin/restaurants');});
router.post('/restaurants/:id/toggle',async(req,res)=>{const r=await Restaurant.findById(req.params.id);if(r){r.isActive=!r.isActive;await r.save();}res.redirect('/admin/restaurants');});
router.get('/customers',async(req,res)=>{const customers=await User.find({role:'customer'}).select('name email createdAt isActive').sort({createdAt:-1});res.render('admin/customers',{title:'Customers',customers});});
router.get('/menu',async(req,res)=>{const items=await MenuItem.find().sort({category:1,name:1});res.render('admin/menu',{title:'Menu management',items});});
router.post('/menu',async(req,res)=>{const {name,description,category,price}=req.body;if(name&&+price>=0)await MenuItem.create({name,description,category,price:+price,isVeg:req.body.isVeg==='on',isSpecial:req.body.isSpecial==='on'});res.redirect('/admin/menu');});
router.post('/menu/:id/toggle',async(req,res)=>{const item=await MenuItem.findById(req.params.id);if(item){item.isAvailable=!item.isAvailable;await item.save();}res.redirect('/admin/menu');});
router.post('/menu/:id/delete',async(req,res)=>{await MenuItem.findByIdAndDelete(req.params.id);res.redirect('/admin/menu');});
router.get('/reviews',async(req,res)=>{const reviews=await Review.find().populate('user restaurant').sort({createdAt:-1});res.render('admin/reviews',{title:'Reviews moderation',reviews});});
router.post('/reviews/:id/toggle',async(req,res)=>{const r=await Review.findById(req.params.id);if(r){r.status=r.status==='Visible'?'Hidden':'Visible';await r.save();}res.redirect('/admin/reviews');});
module.exports=router;
