const router=require('express').Router(),{requireAdmin}=require('../middleware/auth');
const escapeRegex=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const Booking=require('../models/Booking'),User=require('../models/User'),Restaurant=require('../models/Restaurant'),MenuItem=require('../models/MenuItem'),Review=require('../models/Review'),Order=require('../models/Order'),SupportTicket=require('../models/SupportTicket');
router.use(requireAdmin);
router.get('/',async(req,res)=>{
 const today=new Date().toISOString().slice(0,10);
 await Booking.updateMany({bookingDate:{$lt:today},status:{$in:['Pending','Confirmed','Awaiting Approval']}},{status:'Expired'});
 const [totalBookings,todayBookings,pending,confirmed,completed,cancelled,expired,customers,restaurants,recent,menuCount,paid,ordersCount,orderRevenue]=await Promise.all([
 Booking.countDocuments(),Booking.countDocuments({bookingDate:today}),Booking.countDocuments({status:'Pending'}),Booking.countDocuments({status:'Confirmed'}),Booking.countDocuments({status:'Completed'}),Booking.countDocuments({status:'Cancelled'}),Booking.countDocuments({status:'Expired'}),User.countDocuments({role:'customer'}),Restaurant.countDocuments(),Booking.find().populate('user restaurant').sort({createdAt:-1}).limit(10),MenuItem.countDocuments(),Booking.countDocuments({paymentStatus:'Paid (demo)'}),Order.countDocuments(),Order.aggregate([{$match:{status:{$nin:['Cancelled','Expired']}}},{$group:{_id:null,total:{$sum:'$total'}}}])]);
 res.render('admin/dashboard',{title:'Admin dashboard',stats:{totalBookings,todayBookings,pending,confirmed,completed,cancelled,expired,customers,restaurants,menuCount,paid,ordersCount,orderRevenue:orderRevenue[0]?.total||0},recent});
});
router.get('/bookings',async(req,res)=>{
 await Booking.updateMany({bookingDate:{$lt:new Date().toISOString().slice(0,10)},status:{$in:['Pending','Confirmed','Awaiting Approval']}},{status:'Expired'});
 const filter={};if(req.query.status)filter.status=req.query.status;
 if(req.query.q){const q=req.query.q.trim();const users=await User.find({$or:[{name:new RegExp(escapeRegex(q),'i')},{email:new RegExp(escapeRegex(q),'i')}] }).select('_id');filter.$or=[{bookingCode:new RegExp(escapeRegex(q),'i')},{user:{$in:users.map(u=>u._id)}}];}
 const bookings=await Booking.find(filter).populate('user restaurant').sort({createdAt:-1});
 res.render('admin/bookings',{title:'Manage bookings',bookings,search:req.query.q||'',selectedStatus:req.query.status||'All'});
});
router.get('/orders',async(req,res)=>{const orders=await Order.find().populate('user').sort({createdAt:-1});res.render('admin/orders',{title:'Food orders',orders});});
router.post('/orders/:id/update',async(req,res)=>{const allowed=['Placed','Accepted','Preparing','Ready','Completed','Cancelled','Expired'];const update={};if(allowed.includes(req.body.status))update.status=req.body.status;if(req.body.paymentMethod)update.paymentMethod=String(req.body.paymentMethod).slice(0,60);const total=Number(req.body.total);if(Number.isFinite(total)&&total>=0)update.total=total;await Order.findByIdAndUpdate(req.params.id,{$set:update});res.redirect('/admin/orders');});
router.post('/orders/:id/delete',async(req,res)=>{await Order.findByIdAndDelete(req.params.id);res.redirect('/admin/orders');});
router.post('/bookings/:id/status',async(req,res)=>{const allowed=['Pending','Confirmed','Awaiting Approval','Checked In','Seated','Completed','Cancelled','No Show','Expired'];if(allowed.includes(req.body.status))await Booking.findByIdAndUpdate(req.params.id,{status:req.body.status});res.redirect('/admin/bookings');});
router.get('/restaurants',async(req,res)=>{const restaurants=await Restaurant.find().sort({city:1,name:1});res.render('admin/restaurants',{title:'Manage restaurants',restaurants});});
router.post('/restaurants',async(req,res)=>{const {name,city,area,cuisine,description,capacity,price}=req.body;if(name&&city&&area&&cuisine&&price)await Restaurant.create({name,city,area,cuisine,description,price:String(price).slice(0,40),capacity:Math.max(4,+capacity||30)});res.redirect('/admin/restaurants');});
router.post('/restaurants/:id/update',async(req,res)=>{const {name,city,area,cuisine,description,capacity,price}=req.body;if(name&&city&&area&&cuisine&&price)await Restaurant.findByIdAndUpdate(req.params.id,{name,city,area,cuisine,description,price:String(price).slice(0,40),capacity:Math.max(4,+capacity||30)});res.redirect('/admin/restaurants');});
router.post('/restaurants/:id/toggle',async(req,res)=>{const r=await Restaurant.findById(req.params.id);if(r){r.isActive=!r.isActive;await r.save();}res.redirect('/admin/restaurants');});
router.get('/customers',async(req,res)=>{const customers=await User.find({role:'customer'}).select('name email phone isActive createdAt').sort({createdAt:-1});res.render('admin/customers',{title:'Customers',customers});});
router.post('/customers/:id/update',async(req,res)=>{const name=(req.body.name||'').trim(),email=(req.body.email||'').trim().toLowerCase(),phone=(req.body.phone||'').trim();if(name.length>=2&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){await User.findOneAndUpdate({_id:req.params.id,role:'customer'},{$set:{name,email,phone}});}res.redirect('/admin/customers');});
router.post('/customers/:id/toggle',async(req,res)=>{const u=await User.findOne({_id:req.params.id,role:'customer'});if(u){u.isActive=u.isActive===false?true:false;await u.save();}res.redirect('/admin/customers');});
router.post('/customers/:id/delete',async(req,res)=>{const u=await User.findOne({_id:req.params.id,role:'customer'});if(u){await Promise.all([Booking.deleteMany({user:u._id}),Order.deleteMany({user:u._id}),Review.deleteMany({user:u._id}),SupportTicket.deleteMany({user:u._id})]);await u.deleteOne();}res.redirect('/admin/customers');});
router.get('/menu',async(req,res)=>{const items=await MenuItem.find().sort({category:1,name:1});res.render('admin/menu',{title:'Menu management',items});});
router.post('/menu',async(req,res)=>{const {name,description,category,price}=req.body;if(name&&Number.isFinite(+price)&&+price>=0)await MenuItem.create({name,description,category,price:+price,isVeg:req.body.isVeg==='on',isSpecial:req.body.isSpecial==='on',image:req.body.image||'/images/menu/01-hyderabadi-chicken-dum-biryani.webp'});res.redirect('/admin/menu');});
router.post('/menu/:id/update',async(req,res)=>{const {name,description,category,price}=req.body;if(name&&Number.isFinite(+price)&&+price>=0)await MenuItem.findByIdAndUpdate(req.params.id,{name,description,category,price:+price,isVeg:req.body.isVeg==='on',isSpecial:req.body.isSpecial==='on'});res.redirect('/admin/menu');});
router.post('/menu/:id/toggle',async(req,res)=>{const item=await MenuItem.findById(req.params.id);if(item){item.isAvailable=!item.isAvailable;await item.save();}res.redirect('/admin/menu');});
router.post('/menu/:id/delete',async(req,res)=>{await MenuItem.findByIdAndDelete(req.params.id);res.redirect('/admin/menu');});
router.get('/reviews',async(req,res)=>{const reviews=await Review.find().populate('user restaurant').sort({createdAt:-1});res.render('admin/reviews',{title:'Reviews moderation',reviews});});
router.post('/reviews/:id/toggle',async(req,res)=>{const r=await Review.findById(req.params.id);if(r){r.status=r.status==='Visible'?'Hidden':'Visible';await r.save();}res.redirect('/admin/reviews');});
router.post('/reviews/:id/delete',async(req,res)=>{await Review.findByIdAndDelete(req.params.id);res.redirect('/admin/reviews');});
router.get('/support',async(req,res)=>{const tickets=await SupportTicket.find().populate('user','name email').sort({createdAt:-1});res.render('admin/support',{title:'Customer support',tickets});});
router.post('/support/:id/status',async(req,res)=>{const allowed=['Open','In Progress','Resolved','Closed'];if(allowed.includes(req.body.status))await SupportTicket.findByIdAndUpdate(req.params.id,{status:req.body.status});res.redirect('/admin/support');});
router.post('/support/:id/delete',async(req,res)=>{await SupportTicket.findByIdAndDelete(req.params.id);res.redirect('/admin/support');});
module.exports=router;
