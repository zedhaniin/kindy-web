import { v2 as cloudinary } from "cloudinary";

function ensureCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary credentials are not configured.");
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return { cloudName, apiKey, apiSecret };
}

export function createSignedUploadParams(userId: string) {
  const { cloudName, apiKey, apiSecret } = ensureCloudinaryConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = `kindy/${userId}`;

  const signature = cloudinary.utils.api_sign_request(
    {
      timestamp,
      folder,
    },
    apiSecret
  );

  return {
    timestamp,
    signature,
    apiKey,
    cloudName,
    folder,
  };
}

export async function deleteCloudinaryAsset(
  publicId: string,
  resourceType: "image" | "raw"
) {
  ensureCloudinaryConfig();
  await cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
  });
}
