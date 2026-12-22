require('dotenv').config();
const express=require('express');
const session=require('express-session');
const MongoStore=require('connect-mongo');
const mongoose=require('mongoose');
const helmet=require('helmet');
const morgan=require('morgan');
const path=require('path');
const bcrypt=require('bcryptjs');
const User=require('./src/models/User');
const {seedRestaurants,seedMenu}=require('./src/utils/seed');
const app=express();
const PORT=process.env.PORT||10000;
app.set('trust proxy',1);
app.set('view engine','ejs');
app.set('views',path.join(__dirname,'src/views'));
app.use(helmet({contentSecurityPolicy:false}));
app.use(morgan('tiny'));
app.use(express.urlencoded({extended:true}));
app.use(express.json());
app.use(express.static(path.join(__dirname,'public')));
app.use(session({
 name:'restaurant.sid',
 secret:process.env.SESSION_SECRET||'local-dev-secret-change-before-deploy',
 resave:false,saveUninitialized:false,rolling:true,
 store:MongoStore.create({mongoUrl:process.env.MONGODB_URI,collectionName:'sessions',ttl:604800}),
 cookie:{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',maxAge:604800000}
}));
app.use((req,res,next)=>{res.locals.currentUser=req.session.user||null;res.locals.flash=req.session.flash||null;delete req.session.flash;next();});
app.use('/',require('./src/routes/pages'));
app.use('/auth',require('./src/routes/auth'));
app.use('/bookings',require('./src/routes/bookings'));
app.use('/orders',require('./src/routes/orders'));
app.use('/admin',require('./src/routes/admin'));
app.use('/api',require('./src/routes/api'));
app.use((req,res)=>res.status(404).render('error',{title:'Page not found',message:'We could not find that page.'}));
app.use((err,req,res,next)=>{console.error('Request error:',err);if(req.path.startsWith('/api/'))return res.status(500).json({ok:false,message:'Something went wrong.'});res.status(500).render('error',{title:'Something went wrong',message:'Please try again.'});});
async function start(){
 if(!process.env.MONGODB_URI)throw new Error('MONGODB_URI is missing in Render Environment.');
 await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:20000});
 console.log('MongoDB connected');
 await seedRestaurants();
 await seedMenu();
 if(process.env.ADMIN_EMAIL&&process.env.ADMIN_PASSWORD){
  const email=process.env.ADMIN_EMAIL.trim().toLowerCase();
  let admin=await User.findOne({email});
  if(!admin){admin=await User.create({name:'Restaurant Administrator',email,password:await bcrypt.hash(process.env.ADMIN_PASSWORD,12),role:'admin'});console.log('Initial admin account created:',email);}
  else if(admin.role!=='admin'){admin.role='admin';await admin.save();console.log('Configured admin account promoted:',email);}
 }
 app.listen(PORT,'0.0.0.0',()=>console.log(`Restaurant booking app running on port ${PORT}`));
}
start().catch(err=>{console.error('Startup failed:',err);process.exit(1);});
