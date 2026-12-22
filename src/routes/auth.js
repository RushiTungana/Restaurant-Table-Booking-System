const router=require('express').Router(), bcrypt=require('bcryptjs'), User=require('../models/User');
const userData=u=>({id:u._id.toString(),name:u.name,email:u.email,role:u.role||'customer'});
const regenerate=req=>new Promise((ok,no)=>req.session.regenerate(e=>e?no(e):ok()));
const save=req=>new Promise((ok,no)=>req.session.save(e=>e?no(e):ok()));
router.get('/register',(req,res)=>res.render('register',{title:'Create account'}));
router.post('/register',async(req,res,next)=>{
 try{
  const name=(req.body.name||'').trim(),email=(req.body.email||'').trim().toLowerCase(),password=req.body.password||'';
  if(name.length<2||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<10 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)){req.session.flash={type:'error',message:'Enter a valid name and email. Password must be at least 10 characters and include a letter and a number.'};return res.redirect('/auth/register');}
  if(await User.findOne({email})){req.session.flash={type:'error',message:'This email is already registered. Please log in.'};return res.redirect('/auth/login');}
  const user=await User.create({name,email,password:await bcrypt.hash(password,12),role:'customer'});
  await regenerate(req);req.session.user=userData(user);await save(req);return res.redirect('/dashboard');
 }catch(e){if(e.code===11000){req.session.flash={type:'error',message:'This email is already registered. Please log in.'};return res.redirect('/auth/login');}next(e);}
});
router.get('/login',(req,res)=>res.render('login',{title:'Welcome back'}));
router.post('/login',async(req,res,next)=>{
 try{
  const email=(req.body.email||'').trim().toLowerCase(),password=req.body.password||'';
  if(!email||!password){req.session.flash={type:'error',message:'Enter both email and password.'};return res.redirect('/auth/login');}
  const user=await User.findOne({email});
  if(!user){req.session.flash={type:'error',message:'Email or password is incorrect.'};return res.redirect('/auth/login');}
  let valid=false;
  if(/^\$2[aby]\$/.test(user.password))valid=await bcrypt.compare(password,user.password);
  else {valid=password===user.password;if(valid)user.password=await bcrypt.hash(password,12);}
  if(!valid){req.session.flash={type:'error',message:'Email or password is incorrect.'};return res.redirect('/auth/login');}
  if(user.isActive===false){req.session.flash={type:'error',message:'This account is disabled.'};return res.redirect('/auth/login');}
  await user.save();await regenerate(req);req.session.user=userData(user);await save(req);
  return res.redirect(user.role==='admin'?'/admin':'/dashboard');
 }catch(e){next(e);}
});
router.post('/logout',(req,res)=>req.session.destroy(()=>{res.clearCookie('foodspot.sid',{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production'});res.redirect('/');}));
module.exports=router;
