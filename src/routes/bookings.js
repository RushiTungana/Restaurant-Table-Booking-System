const router=require('express').Router(),crypto=require('crypto'),PDFDocument=require('pdfkit');
const Booking=require('../models/Booking'),Restaurant=require('../models/Restaurant');
const {requireLogin}=require('../middleware/auth');
router.get('/new/:restaurantId',requireLogin,async(req,res)=>{const restaurant=await Restaurant.findById(req.params.restaurantId);if(!restaurant||!restaurant.isActive)return res.redirect('/');res.render('booking-form',{title:'Reserve a table',restaurant});});
router.post('/',requireLogin,async(req,res)=>{
 const {restaurantId,bookingDate,timeSlot,tableNumber,guests,occasion,requests,seatingPreference,mobile}=req.body,date=new Date(`${req.body.bookingDate}T00:00:00`);
 if(!restaurantId||!bookingDate||Number.isNaN(date.getTime())||date<new Date(new Date().toDateString())||!['12:00 PM','1:00 PM','2:00 PM','6:00 PM','7:00 PM','8:00 PM','9:00 PM'].includes(timeSlot)||!Number.isInteger(+guests)||+guests<1||+guests>12){req.session.flash={type:'error',message:'Please check date, time and guest count.'};return res.redirect(`/bookings/new/${restaurantId}`);}
 const restaurant=await Restaurant.findById(restaurantId);if(!restaurant||!restaurant.isActive)return res.redirect('/');
 const count=await Booking.countDocuments({restaurant:restaurantId,bookingDate,timeSlot,status:{$in:['Pending','Confirmed']}});
 if(count>=Math.max(1,Math.floor(restaurant.capacity/4))){req.session.flash={type:'error',message:'That time is full. Please choose another slot.'};return res.redirect(`/bookings/new/${restaurantId}`);}
 if(tableNumber && !/^T([1-9]|1[0-2])$/.test(tableNumber)){req.session.flash={type:'error',message:'Please choose a valid table.'};return res.redirect(`/bookings/new/${restaurantId}`);}
 const tableTaken=tableNumber?await Booking.exists({restaurant:restaurantId,bookingDate,timeSlot,tableNumber,status:{$in:['Pending','Confirmed','Awaiting Approval','Checked In','Seated']}}):false;
 if(tableTaken){req.session.flash={type:'error',message:'That table is already reserved for this time. Please select another table.'};return res.redirect(`/bookings/new/${restaurantId}`);}
 const booking=await Booking.create({user:req.session.user.id,restaurant:restaurantId,bookingDate,timeSlot,tableNumber:tableNumber||'Auto',guests:+guests,occasion,requests,seatingPreference,mobile,bookingCode:'FS-'+crypto.randomBytes(3).toString('hex').toUpperCase()});
 res.redirect(`/bookings/${booking._id}/payment`);
});
router.get('/:id/payment',requireLogin,async(req,res)=>{const booking=await Booking.findOne({_id:req.params.id,user:req.session.user.id}).populate('restaurant');if(!booking)return res.status(404).render('error',{title:'Booking not found',message:'This booking could not be found.'});res.render('payment',{title:'Complete reservation',booking});});
router.post('/:id/mock-payment',requireLogin,async(req,res)=>{
 const method=req.body.paymentMethod,allowed=['UPI','Google Pay','PhonePe','Card','Cash at restaurant'];
 const b=await Booking.findOne({_id:req.params.id,user:req.session.user.id}).populate('restaurant');
 if(!b)return res.status(404).render('error',{title:'Booking not found',message:'This booking could not be found.'});
 if(!allowed.includes(method)){req.session.flash={type:'error',message:'Choose a payment option.'};return res.redirect(`/bookings/${b._id}/payment`);}
 if(b.status==='Cancelled')return res.redirect('/dashboard');
 b.paymentMethod=method;b.paymentStatus=method==='Cash at restaurant'?'Not started':'Paid (demo)';
 b.demoPaymentReference=method==='Cash at restaurant'?'':'DEMO-'+crypto.randomBytes(5).toString('hex').toUpperCase();
 b.invoiceNumber='INV-'+b.bookingCode;b.status='Confirmed';await b.save();
 req.session.flash={type:'success',message:'Reservation confirmed. Your demo receipt is ready.'};
 res.redirect(`/bookings/${b._id}/confirmation`);
});
router.get('/:id/confirmation',requireLogin,async(req,res)=>{const b=await Booking.findOne({_id:req.params.id,user:req.session.user.id}).populate('restaurant').populate('user');if(!b)return res.status(404).render('error',{title:'Booking not found',message:'Booking not found.'});res.render('confirmation',{title:'Reservation confirmed',booking:b});});
router.get('/:id/invoice.pdf',requireLogin,async(req,res)=>{
 const b=await Booking.findOne({_id:req.params.id,user:req.session.user.id}).populate('restaurant').populate('user');if(!b)return res.status(404).send('Invoice not found');
 const doc=new PDFDocument({size:'A4',margin:54});res.setHeader('Content-Type','application/pdf');res.setHeader('Content-Disposition',`attachment; filename="Table-Thyme-${b.bookingCode}.pdf"`);doc.pipe(res);
 doc.fillColor('#20372d').fontSize(23).font('Helvetica-Bold').text('FOODSPOT');
 doc.moveDown(.4).fillColor('#bd795b').fontSize(10).text('RESERVATION INVOICE / PAYMENT RECEIPT');
 doc.moveDown(1.5).fillColor('#18251f').fontSize(18).font('Helvetica-Bold').text('Reservation confirmation');
 const rows=[['Invoice',b.invoiceNumber||'INV-'+b.bookingCode],['Booking reference',b.bookingCode],['Customer',b.user?.name||'Customer'],['Email',b.user?.email||''],['Restaurant',b.restaurant?.name||'Restaurant'],['Location',b.restaurant?`${b.restaurant.area}, ${b.restaurant.city}`:''],['Date',b.bookingDate],['Time',b.timeSlot],['Table',b.tableNumber||'Auto'],['Guests',String(b.guests)],['Payment method',b.paymentMethod||'Not selected'],['Payment status',b.paymentStatus],['Payment reference',b.demoPaymentReference||'Not applicable'],['Reservation status',b.status]];
 doc.moveDown().fontSize(10).fillColor('#333');rows.forEach(([k,v])=>{doc.font('Helvetica-Bold').text(k,{continued:true,width:145});doc.font('Helvetica').text(v||'—');doc.moveDown(.45);});
 doc.moveDown().fillColor('#9b493e').fontSize(9).text('DEMO RECEIPT: No real money was collected. No bank, UPI or card payment was processed.');
 doc.moveDown().fillColor('#666').text('Thank you for choosing FoodSpot.');doc.end();
});
router.post('/:id/cancel',requireLogin,async(req,res)=>{await Booking.findOneAndUpdate({_id:req.params.id,user:req.session.user.id,status:{$in:['Pending','Confirmed']}},{status:'Cancelled'});req.session.flash={type:'success',message:'Your reservation was cancelled.'};res.redirect('/dashboard');});
module.exports=router;
