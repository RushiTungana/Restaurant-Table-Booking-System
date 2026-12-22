const mongoose=require('mongoose');
const schema=new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},restaurant:{type:mongoose.Schema.Types.ObjectId,ref:'Restaurant',required:true},rating:{type:Number,min:1,max:5,required:true},comment:{type:String,maxlength:800,default:''},status:{type:String,enum:['Visible','Hidden'],default:'Visible'}},{timestamps:true});
schema.index({user:1,restaurant:1},{unique:true});module.exports=mongoose.model('Review',schema);
