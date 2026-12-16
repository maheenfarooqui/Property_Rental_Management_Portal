import crypto from "crypto";
import Property from "../models/Property.js";
import User from "../models/User.js";
import AppError from "./AppError.js";

const API_URL = "https://api.imagekit.io/v1/files";
const UPLOAD_FOLDER = "/property-rental";
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_MB = 5;
const AUTH_LIFETIME_SECONDS = 10 * 60;

// Everything React needs for a direct upload. The private key only signs, it is never sent.
export const getUploadAuth = () => {
  const { IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, IMAGEKIT_URL_ENDPOINT } = process.env;
  if (!IMAGEKIT_PUBLIC_KEY || !IMAGEKIT_PRIVATE_KEY || !IMAGEKIT_URL_ENDPOINT) {
    throw new AppError(503, "Image upload is not configured on the server");
  }

  const token = crypto.randomUUID();
  const expire = Math.floor(Date.now() / 1000) + AUTH_LIFETIME_SECONDS;
  const signature = crypto
    .createHmac("sha1", IMAGEKIT_PRIVATE_KEY)
    .update(token + expire)
    .digest("hex");

  return {
    token,
    expire,
    signature,
    publicKey: IMAGEKIT_PUBLIC_KEY,
    urlEndpoint: IMAGEKIT_URL_ENDPOINT,
    folder: UPLOAD_FOLDER,
    allowedTypes: ALLOWED_TYPES,
    maxSizeMB: MAX_SIZE_MB,
  };
};

const request = async (path, method = "GET") => {
  const credentials = Buffer.from(`${process.env.IMAGEKIT_PRIVATE_KEY}:`).toString("base64");
  try {
    return await fetch(`${API_URL}/${path}`, {
      method,
      headers: { Authorization: `Basic ${credentials}` },
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    console.error("ImageKit request failed:", error.message);
    throw new AppError(502, "Image service is not reachable, please try again");
  }
};

// Failures are only logged: a leftover file must not undo a change that is already saved
export const deleteImages = async (fileIds) => {
  await Promise.all(
    fileIds.map(async (fileId) => {
      try {
        const response = await request(encodeURIComponent(fileId), "DELETE");
        if (!response.ok && response.status !== 404) throw new Error(`status ${response.status}`);
      } catch (error) {
        console.error(`Could not delete ImageKit file ${fileId}: ${error.message}`);
      }
    })
  );
};

// Looks the uploaded file up on ImageKit and checks it there. The URL comes from ImageKit,
// never from the request, so a manually typed image URL cannot be saved.
export const verifyUploadedImage = async (fileId) => {
  if (typeof fileId !== "string" || !fileId) throw new AppError(400, "Image fileId is required");

  // File ids are visible in listings, so stop anyone from attaching (and later deleting) another's image
  const inUse =
    (await Property.exists({ "images.fileId": fileId })) ||
    (await User.exists({ profileImageFileId: fileId }));
  if (inUse) throw new AppError(400, "This image is already in use");

  const response = await request(`${encodeURIComponent(fileId)}/details`);
  if (response.status === 400 || response.status === 404) {
    throw new AppError(400, "Image was not found on ImageKit, please upload it again");
  }
  if (!response.ok) {
    console.error(`ImageKit details failed with status ${response.status}`);
    throw new AppError(502, "Image service returned an error, please try again");
  }

  const file = await response.json();
  if (!file.filePath?.startsWith(`${UPLOAD_FOLDER}/`)) {
    throw new AppError(400, "Image was not uploaded through this portal");
  }

  const isAllowedType = ALLOWED_TYPES.includes(file.mime);
  if (!isAllowedType || file.size > MAX_SIZE_MB * 1024 * 1024) {
    await deleteImages([fileId]);
    throw new AppError(
      400,
      isAllowedType ? `Image must be smaller than ${MAX_SIZE_MB} MB` : "Only JPG, PNG or WEBP images are allowed"
    );
  }

  return { url: file.url, fileId: file.fileId };
};
