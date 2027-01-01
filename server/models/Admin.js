import mongoose from 'mongoose';
const schema=new mongoose.Schema({name:{type:String,required:true,trim:true},email:{type:String,required:true,unique:true,lowercase:true,trim:true},password:{type:String,required:true},active:{type:Boolean,default:true}},{timestamps:true});
export default mongoose.model('Admin',schema);
