const mongoose=require('mongoose');
const schema=new mongoose.Schema({
 user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
 type:{type:String,enum:['Support','Complaint'],required:true},
 subject:{type:String,required:true,trim:true,maxlength:120},
 message:{type:String,required:true,trim:true,maxlength:2000},
 status:{type:String,enum:['Open','In Progress','Resolved','Closed'],default:'Open'}
},{timestamps:true});
module.exports=mongoose.model('SupportTicket',schema);
