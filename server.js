require('dotenv').config();
const express=require('express'), session=require('express-session'), MongoStore=require('connect-mongo');
const mongoose=require('mongoose'), helmet=require('helmet'), morgan=require('morgan'), path=require('path'), bcrypt=require('bcryptjs');
const User=require('./src/models/User'), MenuItem=require('./src/models/MenuItem'), {seedRestaurants}=require('./src/utils/seed');
const app=express(), PORT=process.env.PORT||10000;
app.set('trust proxy',1); // Required for secure cookies behind Render's HTTPS proxy.
app.set('view engine','ejs'); app.set('views',path.join(__dirname,'src/views'));
app.use(helmet({contentSecurityPolicy:false})); app.use(morgan('tiny'));
app.use(express.urlencoded({extended:true})); app.use(express.json()); app.use(express.static(path.join(__dirname,'public')));
app.use(session({
 name:'restaurant.sid', secret:process.env.SESSION_SECRET||'local-dev-secret-change-before-deploy',
 resave:false, saveUninitialized:false, rolling:true,
 store:MongoStore.create({mongoUrl:process.env.MONGODB_URI,collectionName:'sessions',ttl:604800}),
 cookie:{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',maxAge:604800000}
}));
app.use((req,res,next)=>{res.locals.currentUser=req.session.user||null;res.locals.flash=req.session.flash||null;delete req.session.flash;next();});
app.use('/',require('./src/routes/pages')); app.use('/auth',require('./src/routes/auth'));
app.use('/bookings',require('./src/routes/bookings')); app.use('/admin',require('./src/routes/admin')); app.use('/api',require('./src/routes/api'));
app.use((req,res)=>res.status(404).render('error',{title:'Page not found',message:'We could not find that page.'}));
app.use((err,req,res,next)=>{console.error('Request error:',err);if(req.path.startsWith('/api/'))return res.status(500).json({ok:false,message:'Something went wrong.'});res.status(500).render('error',{title:'Something went wrong',message:'Please try again.'});});
async function start(){
 if(!process.env.MONGODB_URI)throw new Error('MONGODB_URI is missing in Render Environment.');
 await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:20000}); console.log('MongoDB connected');
 await seedRestaurants();
  if(await MenuItem.countDocuments()===0){
    await MenuItem.insertMany([
      {name:'Hyderabadi Dum Biryani',category:'Indian',description:'Fragrant basmati rice, warming spices and slow-cooked flavours.',price:299,isVeg:false,isSpecial:true},
      {name:'Paneer Tikka',category:'Starters',description:'Char-grilled paneer with peppers and house marinade.',price:229,isVeg:true},
      {name:'Andhra Chilli Chicken',category:'Starters',description:'A bold regional favourite with curry leaves and chillies.',price:269,isVeg:false},
      {name:'Creamy Butter Paneer',category:'Indian',description:'Paneer in a velvety tomato and cashew gravy.',price:279,isVeg:true},
      {name:'Wood-fired Margherita',category:'Italian',description:'Tomato, mozzarella and fresh basil.',price:319,isVeg:true},
      {name:'Chocolate Mousse',category:'Desserts',description:'Dark chocolate mousse with a delicate cocoa finish.',price:149,isVeg:true},
      {name:'Rose & Lime Cooler',category:'Beverages',description:'A refreshing floral citrus cooler.',price:119,isVeg:true},
      {name:'Chef Seasonal Special',category:'Chef Specials',description:'Ask the team about today’s seasonal creation.',price:349,isVeg:false,isSpecial:true}
    ]);
  }
 if(process.env.ADMIN_EMAIL&&process.env.ADMIN_PASSWORD){
  const email=process.env.ADMIN_EMAIL.trim().toLowerCase(); let admin=await User.findOne({email});
  if(!admin){admin=await User.create({name:'Restaurant Administrator',email,password:await bcrypt.hash(process.env.ADMIN_PASSWORD,12),role:'admin'});console.log('Initial admin account created:',email);}
  else if(admin.role!=='admin'){admin.role='admin';await admin.save();console.log('Configured admin account promoted:',email);}
 }
 app.listen(PORT,'0.0.0.0',()=>console.log(`Restaurant booking app running on port ${PORT}`));
}
start().catch(err=>{console.error('Startup failed:',err);process.exit(1);});
