import mongoose from 'mongoose';
const schema=new mongoose.Schema({product:{type:mongoose.Schema.Types.ObjectId,ref:'Product',unique:true,required:true},order:{type:Number,default:0}},{timestamps:true});
export default mongoose.model('FeaturedProduct',schema);
