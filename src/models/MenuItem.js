const mongoose=require('mongoose');
const schema=new mongoose.Schema({name:{type:String,required:true,trim:true},description:{type:String,default:''},category:{type:String,default:'Indian'},price:{type:Number,min:0,required:true},isVeg:{type:Boolean,default:true},isAvailable:{type:Boolean,default:true},isSpecial:{type:Boolean,default:false},image:{type:String,default:''}},{timestamps:true});
module.exports=mongoose.model('MenuItem',schema);
