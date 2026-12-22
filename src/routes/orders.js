const router=require('express').Router(),crypto=require('crypto'),PDFDocument=require('pdfkit');
const Order=require('../models/Order'),MenuItem=require('../models/MenuItem');
const {requireLogin}=require('../middleware/auth');
router.post('/',requireLogin,async(req,res)=>{
 const item=await MenuItem.findOne({_id:req.body.menuItem,isAvailable:true});
 const quantity=Math.max(1,Math.min(20,parseInt(req.body.quantity||'1',10)));
 if(!item){req.session.flash={type:'error',message:'That dish is currently unavailable.'};return res.redirect('/menu');}
 const order=await Order.create({user:req.session.user.id,items:[{menuItem:item._id,name:item.name,price:item.price,quantity}],total:item.price*quantity,orderCode:'ORD-'+crypto.randomBytes(4).toString('hex').toUpperCase()});
 req.session.flash={type:'success',message:`Order ${order.orderCode} placed. Pay at restaurant; no online payment was taken.`};
 res.redirect('/dashboard');
});

router.get('/:id/invoice.pdf',requireLogin,async(req,res)=>{
 const order=await Order.findOne({_id:req.params.id,user:req.session.user.id}).populate('user');
 if(!order)return res.status(404).send('Order not found');
 const doc=new PDFDocument({size:'A4',margin:54});
 res.setHeader('Content-Type','application/pdf');
 res.setHeader('Content-Disposition',`attachment; filename="Table-Thyme-${order.orderCode}.pdf"`);
 doc.pipe(res);doc.fillColor('#20372d').fontSize(23).font('Helvetica-Bold').text('TABLE & THYME');
 doc.moveDown(.4).fillColor('#bd795b').fontSize(10).text('FOOD ORDER RECEIPT');
 doc.moveDown(1).fillColor('#18251f').fontSize(16).text('Order confirmation');
 doc.fontSize(10).fillColor('#333').text(`Order: ${order.orderCode}`).text(`Customer: ${order.user?.name||'Customer'}`).text(`Date: ${order.createdAt.toLocaleString('en-IN')}`).text(`Status: ${order.status}`).moveDown();
 order.items.forEach(i=>doc.text(`${i.name}  x ${i.quantity}   ₹${i.price*i.quantity}`));
 doc.moveDown().font('Helvetica-Bold').text(`Total: ₹${order.total}`);
 doc.moveDown().font('Helvetica').fillColor('#9b493e').fontSize(9).text('Payment is due at the restaurant. No online payment was collected.');
 doc.end();
});
module.exports=router;
