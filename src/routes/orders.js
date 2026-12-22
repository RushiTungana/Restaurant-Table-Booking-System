const router=require('express').Router(),crypto=require('crypto'),PDFDocument=require('pdfkit');
const Order=require('../models/Order'),MenuItem=require('../models/MenuItem');
const {requireLogin}=require('../middleware/auth');
router.post('/',requireLogin,async(req,res)=>{
 const item=await MenuItem.findOne({_id:req.body.menuItem,isAvailable:true});
 const parsedQuantity=parseInt(req.body.quantity||'1',10);const quantity=Number.isFinite(parsedQuantity)?Math.max(1,Math.min(20,parsedQuantity)):1;
 if(!item){req.session.flash={type:'error',message:'That dish is currently unavailable.'};return res.redirect('/menu');}
 const cart=req.session.cart||[];const existing=cart.find(x=>x.menuItem===String(item._id));
 if(existing) existing.quantity=Math.min(20,existing.quantity+quantity); else cart.push({menuItem:String(item._id),name:item.name,price:item.price,quantity,image:item.image});
 req.session.cart=cart;req.session.flash={type:'success',message:`${item.name} added to your cart.`};res.redirect(req.get('referer')||'/menu');
});
router.get('/cart',requireLogin,async(req,res)=>res.redirect('/cart'));
router.post('/cart/:id/remove',requireLogin,async(req,res)=>{req.session.cart=(req.session.cart||[]).filter(x=>x.menuItem!==req.params.id);req.session.flash={type:'success',message:'Item removed from cart.'};res.redirect('/cart');});
router.post('/cart/:id/quantity',requireLogin,async(req,res)=>{const item=(req.session.cart||[]).find(x=>x.menuItem===req.params.id);if(item){const parsed=parseInt(req.body.quantity||'1',10);item.quantity=Number.isFinite(parsed)?Math.max(1,Math.min(20,parsed)):1;}res.redirect('/cart');});
router.post('/checkout',requireLogin,async(req,res)=>{
 const cart=req.session.cart||[];if(!cart.length){req.session.flash={type:'error',message:'Your cart is empty.'};return res.redirect('/menu');}
 const ids=cart.map(x=>x.menuItem), live=await MenuItem.find({_id:{$in:ids},isAvailable:true});
 if(live.length!==cart.length){req.session.flash={type:'error',message:'One or more cart items are no longer available. Please review your cart.'};return res.redirect('/cart');}
 const items=cart.map(c=>{const current=live.find(x=>String(x._id)===c.menuItem);return {menuItem:current._id,name:current.name,price:current.price,quantity:c.quantity};});
 const total=items.reduce((sum,x)=>sum+x.price*x.quantity,0);
 const order=await Order.create({user:req.session.user.id,items,total,orderCode:'FS-'+crypto.randomBytes(4).toString('hex').toUpperCase(),paymentMethod:'Pay at restaurant',paymentStatus:'Not paid'});
 req.session.cart=[];req.session.flash={type:'success',message:`Order ${order.orderCode} placed. Payment is due at the restaurant; no money was collected online.`};res.redirect('/dashboard');
});
router.get('/:id/invoice.pdf',requireLogin,async(req,res)=>{
 const order=await Order.findOne({_id:req.params.id,user:req.session.user.id}).populate('user');if(!order)return res.status(404).send('Order not found');
 const doc=new PDFDocument({size:'A4',margin:54});res.setHeader('Content-Type','application/pdf');res.setHeader('Content-Disposition',`attachment; filename="FoodSpot-${order.orderCode}.pdf"`);doc.pipe(res);
 doc.fillColor('#17372b').fontSize(24).font('Helvetica-Bold').text('FOODSPOT');doc.moveDown(.4).fillColor('#a76b32').fontSize(10).text('FOOD ORDER INVOICE');doc.moveDown(1).fillColor('#202820').fontSize(16).text('Order confirmation');doc.fontSize(10).fillColor('#333').text(`Order: ${order.orderCode}`).text(`Customer: ${order.user?.name||'Customer'}`).text(`Date: ${order.createdAt.toLocaleString('en-IN')}`).text(`Status: ${order.status}`).moveDown();
 order.items.forEach(i=>doc.text(`${i.name}  x ${i.quantity}   ₹${(i.price*i.quantity).toLocaleString('en-IN')}`));doc.moveDown().font('Helvetica-Bold').text(`Total: ₹${order.total.toLocaleString('en-IN')}`);doc.moveDown().font('Helvetica').fillColor('#9b493e').fontSize(9).text('Payment due at the restaurant. This invoice does not represent an online payment.');doc.end();
});
module.exports=router;
