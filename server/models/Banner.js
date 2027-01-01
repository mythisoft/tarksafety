import mongoose from 'mongoose';
const schema=new mongoose.Schema({title:{type:String,required:true},subtitle:String,buttonText:String,buttonLink:String,image:String,video:String,order:{type:Number,default:0},active:{type:Boolean,default:true}},{timestamps:true});
export default mongoose.model('Banner',schema);
