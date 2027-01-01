import mongoose from 'mongoose';
const schema=new mongoose.Schema({
 name:{type:String,required:true,trim:true},slug:{type:String,required:true,unique:true},sku:String,
 category:{type:mongoose.Schema.Types.ObjectId,ref:'Category',required:true},industries:[{type:mongoose.Schema.Types.ObjectId,ref:'Industry'}],
 shortDescription:String,description:String,features:[String],applications:[String],standards:[String],image:String,gallery:[String],
 featured:{type:Boolean,default:false},active:{type:Boolean,default:true}
},{timestamps:true});
export default mongoose.model('Product',schema);
