import mongoose from 'mongoose';
const schema=new mongoose.Schema({title:{type:String,required:true},type:{type:String,enum:['catalogue','brochure','certificate','guide','other'],default:'catalogue'},description:String,fileUrl:String,image:String,active:{type:Boolean,default:true}},{timestamps:true});
export default mongoose.model('Resource',schema);
