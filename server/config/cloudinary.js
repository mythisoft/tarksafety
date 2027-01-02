import { v2 as cloudinary } from 'cloudinary';

export const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

function ensureCloudinaryConfigured() {
  if (!isCloudinaryConfigured()) {
    throw new Error('Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.');
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

export const uploadImageAsset = async (file, subFolder = 'banners') => {
  if (!file || !file.buffer) {
    throw new Error('Invalid image file buffer');
  }

  ensureCloudinaryConfigured();

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `tark-safety/${subFolder}`,
        resource_type: 'image',
        transformation: [{ quality: 'auto:best', fetch_format: 'auto' }],
      },
      (error, res) => {
        if (error) return reject(error);
        resolve(res);
      }
    );
    stream.end(file.buffer);
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
};

export const extractCloudinaryPublicId = (url = '') => {
  if (typeof url !== 'string' || !url.includes('res.cloudinary.com')) return '';
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)\.[a-z0-9]+(?:\?.*)?$/i);
  return match ? match[1] : '';
};

export const deleteImageAsset = async (imageObjOrUrl) => {
  const publicId =
    typeof imageObjOrUrl === 'string'
      ? extractCloudinaryPublicId(imageObjOrUrl)
      : imageObjOrUrl?.publicId || extractCloudinaryPublicId(imageObjOrUrl?.url || '');
  if (!publicId) return;

  if (isCloudinaryConfigured()) {
    ensureCloudinaryConfigured();
    await cloudinary.uploader.destroy(publicId).catch(() => {});
  }
};

export const uploadBannerImage = (file) => uploadImageAsset(file, 'banners');

export const deleteBannerImage = (imageObj) => deleteImageAsset(imageObj);
