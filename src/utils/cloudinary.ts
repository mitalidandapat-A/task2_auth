import { v2 as cloudinary } from "cloudinary";
import { config } from "../config/env";


cloudinary.config({
  cloud_name: config.CLOUDINARY_CLOUD_NAME,
  api_key: config.CLOUDINARY_API_KEY,
  api_secret: config.CLOUDINARY_API_SECRET,
});

export const uploadToCloudinary = async (filePath: string) => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder: "kyc_docs",
      resource_type: "auto",
    });
    return result;
  } catch (error) {
    console.error("Cloudinary upload failed:", error);
    throw new Error("File upload failed");
  }
};
