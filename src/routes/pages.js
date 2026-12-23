const router=require('express').Router();
const Restaurant=require('../models/Restaurant'),Booking=require('../models/Booking'),MenuItem=require('../models/MenuItem'),Review=require('../models/Review'),Order=require('../models/Order');
const {requireLogin}=require('../middleware/auth');
const SupportTicket=require('../models/SupportTicket');
const escapeRegex=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
router.get('/',async(req,res)=>{const restaurants=await Restaurant.find({isActive:true}).sort({rating:-1});const specials=await MenuItem.find({isAvailable:true,isSpecial:true}).limit(6);res.render('home',{title:'Find your table',restaurants,specials});});
router.get('/cart',requireLogin,async(req,res)=>{const cart=req.session.cart||[];const total=cart.reduce((sum,x)=>sum+x.price*x.quantity,0);res.render('cart',{title:'Your cart',cart,total});});
router.get('/menu',async(req,res)=>{
 const items=await MenuItem.find({isAvailable:true}).sort({category:1,name:1});
 res.render('menu',{title:'Our menu',items});
});
router.get('/restaurants/:id',async(req,res)=>{const restaurant=await Restaurant.findById(req.params.id);if(!restaurant||!restaurant.isActive)return res.status(404).render('error',{title:'Restaurant unavailable',message:'This restaurant listing is not available.'});const reviews=await Review.find({restaurant:restaurant._id,status:'Visible'}).populate('user','name').sort({createdAt:-1}).limit(12);res.render('restaurant',{title:restaurant.name,restaurant,reviews});});
router.get('/dashboard',requireLogin,async(req,res)=>{
 const bookings=await Booking.find({user:req.session.user.id}).populate('restaurant').sort({createdAt:-1});
 const menuItems=await MenuItem.find({isAvailable:true}).sort({isSpecial:-1,category:1}).limit(51);
 const orders=await Order.find({user:req.session.user.id}).sort({createdAt:-1});
 const today=new Date().toISOString().slice(0,10);
 for(const b of bookings){if(b.bookingDate<today && !['Completed','Cancelled','No Show','Expired'].includes(b.status)){b.status='Expired';await b.save();}}
 const customerStats={totalBookings:bookings.length,upcoming:bookings.filter(b=>b.bookingDate>=today&&['Pending','Confirmed','Awaiting Approval'].includes(b.status)).length,completed:bookings.filter(b=>b.status==='Completed').length,orderValue:orders.filter(o=>!['Cancelled','Expired'].includes(o.status)).reduce((sum,o)=>sum+o.total,0)};
 res.render('dashboard',{title:'Customer dashboard',bookings,menuItems,orders,customerStats});
});
router.post('/reviews',requireLogin,async(req,res)=>{const {restaurantId,rating,comment}=req.body;if(!restaurantId||+rating<1||+rating>5)return res.redirect('/');await Review.findOneAndUpdate({user:req.session.user.id,restaurant:restaurantId},{rating:+rating,comment:(comment||'').trim(),status:'Visible'},{upsert:true,new:true,runValidators:true});req.session.flash={type:'success',message:'Thank you. Your review has been saved.'};res.redirect(`/restaurants/${restaurantId}`);});

router.get('/contact',async(req,res)=>{const restaurants=await Restaurant.find({isActive:true}).sort({name:1});res.render('contact',{title:'Contact FoodSpot',restaurants});});
router.post('/contact',requireLogin,async(req,res)=>{
 const type=req.body.type==='Review'?'Review':(req.body.type==='Complaint'?'Complaint':'Support');
 const subject=(req.body.subject||'').trim().slice(0,120),message=(req.body.message||'').trim().slice(0,2000);
 if(type==='Review'){
  const rating=Number(req.body.rating),restaurantId=req.body.restaurantId;
  if(!restaurantId||!Number.isInteger(rating)||rating<1||rating>5||message.length<5){req.session.flash={type:'error',message:'Choose a restaurant, rating and review of at least 5 characters.'};return res.redirect('/contact');}
  await Review.findOneAndUpdate({user:req.session.user.id,restaurant:restaurantId},{rating,comment:message,status:'Visible'},{upsert:true,new:true,runValidators:true});
  req.session.flash={type:'success',message:'Thank you. Your review has been submitted.'};return res.redirect('/contact');
 }
 if(subject.length<3||message.length<10){req.session.flash={type:'error',message:'Please enter a subject and a message of at least 10 characters.'};return res.redirect('/contact');}
 await SupportTicket.create({user:req.session.user.id,type,subject,message});
 req.session.flash={type:'success',message:'Your message has been sent to FoodSpot support.'};res.redirect('/contact');
});
router.get('/health',(req,res)=>res.json({ok:true,service:'foodspot',database:require('mongoose').connection.readyState===1?'connected':'disconnected'}));
module.exports=router;
