const multer = require("multer");
const { getCloudinary } = require("../config/cloudinary");

const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return cb(new Error("Only image files are allowed (jpg, png, webp, gif)"));
    }
    return cb(null, true);
  }
});

async function uploadBufferToCloudinary(file) {
  if (!file?.buffer) return "";

  const cloudinary = getCloudinary();
  const publicId = `event-${Date.now()}`;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "event-images",
        resource_type: "image",
        public_id: publicId
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve(result?.secure_url || result?.url || "");
      }
    );

    stream.end(file.buffer);
  });
}

module.exports = { upload, uploadBufferToCloudinary };

