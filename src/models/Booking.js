const mongoose=require('mongoose');
const schema=new mongoose.Schema({
 user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},restaurant:{type:mongoose.Schema.Types.ObjectId,ref:'Restaurant',required:true},
 bookingDate:{type:String,required:true},timeSlot:{type:String,required:true},tableNumber:{type:String,default:'Auto'},guests:{type:Number,min:1,max:20,required:true},
 occasion:{type:String,default:'Casual dining'},seatingPreference:{type:String,default:'Any available'},mobile:{type:String,default:''},requests:{type:String,maxlength:500,default:''},
 status:{type:String,enum:['Pending','Confirmed','Awaiting Approval','Checked In','Seated','Completed','Cancelled','No Show','Expired'],default:'Pending'},
 paymentStatus:{type:String,enum:['Not started','Paid (demo)','Failed'],default:'Not started'},paymentMethod:{type:String,default:''},demoPaymentReference:{type:String,default:''},invoiceNumber:{type:String,default:''},bookingCode:{type:String,unique:true}
},{timestamps:true});
module.exports=mongoose.model('Booking',schema);
