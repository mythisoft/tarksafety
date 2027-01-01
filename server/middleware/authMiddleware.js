import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
export async function protect(req,res,next){
  try {
    const header=req.headers.authorization||'';
    if(!header.startsWith('Bearer ')) return res.status(401).json({message:'Authentication required'});
    const token=header.slice(7); const decoded=jwt.verify(token,process.env.JWT_SECRET);
    const admin=await Admin.findById(decoded.id).select('-password');
    if(!admin || !admin.active) return res.status(401).json({message:'Admin account is unavailable'});
    req.admin=admin; next();
  } catch(e){ return res.status(401).json({message:'Invalid or expired token'}); }
}
