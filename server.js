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
app.use(express.json({limit:'100kb'}));
// Lightweight per-process throttling for authentication endpoints.
const attempts=new Map();
app.use('/auth', (req,res,next)=>{
 if(!['POST'].includes(req.method)) return next();
 const key=(req.ip||'unknown')+':'+req.path, now=Date.now(), windowMs=15*60*1000, max=12;
 let entry=attempts.get(key); if(!entry||now-entry.start>windowMs) entry={start:now,count:0};
 entry.count++; attempts.set(key,entry);
 if(entry.count>max) return res.status(429).send('Too many attempts. Please wait 15 minutes and try again.');
 if(attempts.size>5000) for(const [k,v] of attempts) if(now-v.start>windowMs) attempts.delete(k);
 next();
});
app.use(express.static(path.join(__dirname,'public')));
app.use(session({
 name:'foodspot.sid',
 secret:process.env.SESSION_SECRET||'local-development-only-secret',
 resave:false,saveUninitialized:false,rolling:true,
 store:MongoStore.create({mongoUrl:process.env.MONGODB_URI,collectionName:'sessions',ttl:604800}),
 cookie:{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',maxAge:604800000}
}));
app.use((req,res,next)=>{res.locals.cartCount=(req.session.cart||[]).reduce((n,x)=>n+x.quantity,0);next();});
// Reject cross-origin browser form submissions to reduce CSRF exposure.
app.use((req,res,next)=>{
 if(!['POST','PUT','PATCH','DELETE'].includes(req.method)) return next();
 const origin=req.get('origin');
 // Some privacy-focused browsers and embedded contexts send the opaque Origin value 'null'.
 // SameSite=Lax session cookies remain enabled; validate normal browser origins against proxy-aware hosts.
 if(!origin || origin==='null') return next();
 let originHost;
 try { originHost=new URL(origin).host.toLowerCase(); } catch { return res.status(403).send('The request origin could not be verified. Reload the page and try again.'); }
 const allowedHosts=new Set([req.get('host'),req.hostname,req.get('x-forwarded-host')].filter(Boolean).map(x=>String(x).split(',')[0].trim().toLowerCase()));
 if(!allowedHosts.has(originHost)) return res.status(403).send('Cross-origin request blocked.');
 next();
});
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
 if(process.env.NODE_ENV==='production'&&!process.env.SESSION_SECRET)throw new Error('SESSION_SECRET is required in production.');
 if(!process.env.MONGODB_URI)throw new Error('MONGODB_URI is missing in Render Environment.');
 await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:20000});
 console.log('MongoDB connected');
 await seedRestaurants();
 await seedMenu();
 if(process.env.ADMIN_EMAIL&&process.env.ADMIN_PASSWORD){
  const email=process.env.ADMIN_EMAIL.trim().toLowerCase();
  let admin=await User.findOne({email});
  const passwordHash=await bcrypt.hash(process.env.ADMIN_PASSWORD,12);
  if(!admin){admin=await User.create({name:'FoodSpot Administrator',email,password:passwordHash,role:'admin',isActive:true});console.log('FoodSpot administrator provisioned:',email);}
  else {admin.role='admin';admin.isActive=true;admin.password=passwordHash;admin.name=admin.name||'FoodSpot Administrator';await admin.save();console.log('FoodSpot administrator credentials synchronized from environment:',email);}
 }
 app.listen(PORT,'0.0.0.0',()=>console.log(`Restaurant booking app running on port ${PORT}`));
}
start().catch(err=>{console.error('Startup failed:',err);process.exit(1);});
