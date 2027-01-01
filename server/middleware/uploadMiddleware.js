import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const uploadRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'uploads');
const storage=multer.diskStorage({
  destination:(req,file,cb)=>{const folder=req.params.folder||(req.params.key==='about'?'about':req.baseUrl?.includes('/banners')?'banners':req.baseUrl?.includes('/categories')?'categories':req.baseUrl?.includes('/industries')?'industries':req.baseUrl?.includes('/logos')?'logos':req.baseUrl?.includes('/resources')?'resources':'products');const dir=path.join(uploadRoot,folder);fs.mkdirSync(dir,{recursive:true});cb(null,dir)},
  filename:(req,file,cb)=>cb(null,`${Date.now()}-${Math.round(Math.random()*1e9)}${path.extname(file.originalname).toLowerCase()}`)
});
const fileFilter=(req,file,cb)=>cb(null,/^image\//.test(file.mimetype));
export const upload=multer({storage,fileFilter,limits:{fileSize:5*1024*1024}});
const mediaFilter=(req,file,cb)=>cb(null,/^(image\/|video\/(mp4|webm|ogg)$)/.test(file.mimetype));
export const uploadMedia=multer({storage,fileFilter:mediaFilter,limits:{fileSize:50*1024*1024}});
