const fs = require("fs");
const path = require("path");
const { S3Client } = require("@aws-sdk/client-s3");
const multer = require("multer");
const multerS3 = require("multer-s3");
require("dotenv").config();

const hasS3Config = Boolean(
  process.env.AWS_BUCKET_NAME &&
    process.env.AWS_REGION &&
    process.env.AWS_ACCESS_KEY_ID &&
    process.env.AWS_SECRET_ACCESS_KEY
);

const getSubfolder = (req) => {
  if (req.baseUrl.includes("product")) return "products";
  if (req.baseUrl.includes("testimonial")) return "testimonials";
  return "pets";
};

let s3 = null;
let storage;

if (hasS3Config) {
  s3 = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  });

  storage = multerS3({
    s3,
    bucket: process.env.AWS_BUCKET_NAME,
    metadata: (req, file, cb) => {
      cb(null, { fieldName: file.fieldname });
    },
    key: (req, file, cb) => {
      cb(null, `${getSubfolder(req)}/${Date.now()}-${file.originalname}`);
    },
  });
} else {
  const uploadRoot = path.join(
    __dirname,
    "..",
    process.env.UPLOAD_DIR || "uploads"
  );

  storage = multer.diskStorage({
    destination: (req, file, cb) => {
      const targetDir = path.join(uploadRoot, getSubfolder(req));
      fs.mkdirSync(targetDir, { recursive: true });
      cb(null, targetDir);
    },
    filename: (req, file, cb) => {
      const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filename = `${Date.now()}-${safeName}`;
      cb(null, filename);
    },
  });
}

const rawUpload = multer({ storage });

const attachLocalLocations = (req) => {
  if (hasS3Config) return;
  const baseUrl = `${req.protocol}://${req.get("host")}`;
  const uploadDir = process.env.UPLOAD_DIR || "uploads";
  const folder = getSubfolder(req);

  const setLocation = (file) => {
    if (file && !file.location && file.filename) {
      file.location = `${baseUrl}/${uploadDir}/${folder}/${file.filename}`;
    }
  };

  if (req.file) setLocation(req.file);
  if (req.files) {
    if (Array.isArray(req.files)) {
      req.files.forEach(setLocation);
    } else {
      Object.values(req.files).forEach((list) => list.forEach(setLocation));
    }
  }
};

const wrapMulter = (middleware) => (req, res, next) => {
  middleware(req, res, (err) => {
    if (err) return next(err);
    attachLocalLocations(req);
    next();
  });
};

const upload = {
  single: (field) => wrapMulter(rawUpload.single(field)),
  fields: (fields) => wrapMulter(rawUpload.fields(fields)),
  array: (field, maxCount) => wrapMulter(rawUpload.array(field, maxCount)),
};

module.exports = { upload, s3 };
