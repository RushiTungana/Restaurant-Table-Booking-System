const router=require('express').Router();
const Restaurant=require('../models/Restaurant');
const Booking=require('../models/Booking');
const {requireLogin}=require('../middleware/auth');
router.get('/restaurants',async(req,res)=>res.json({ok:true,data:await Restaurant.find({isActive:true}).select('name city area cuisine rating price')}));
router.get('/my-bookings',requireLogin,async(req,res)=>res.json({ok:true,data:await Booking.find({user:req.session.user.id}).populate('restaurant')}));
module.exports=router;
