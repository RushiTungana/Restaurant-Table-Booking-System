const mongoose=require('mongoose');
const schema=new mongoose.Schema({
 user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
 items:[{menuItem:{type:mongoose.Schema.Types.ObjectId,ref:'MenuItem'},name:String,price:Number,quantity:{type:Number,min:1,max:20}}],
 total:{type:Number,required:true,min:0},
 status:{type:String,enum:['Placed','Accepted','Preparing','Ready','Completed','Cancelled','Expired'],default:'Placed'},
 paymentMethod:{type:String,default:'Pay at restaurant'},
 paymentStatus:{type:String,enum:['Not paid','Paid (demo)'],default:'Not paid'},
 orderCode:{type:String,unique:true,required:true}
},{timestamps:true});
module.exports=mongoose.model('Order',schema);
