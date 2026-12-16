import axios from "axios";
import api from "./client.js";

const UPLOAD_URL = "https://upload.imagekit.io/api/v1/files/upload";

// Uploads straight from the browser to ImageKit and returns { url, fileId }.
// The backend signs the upload and checks the file again before saving it.
export const uploadImage = async (file, onProgress) => {
  const { data: auth } = await api.get("/upload/auth");

  if (!auth.allowedTypes.includes(file.type)) {
    throw new Error(`${file.name}: only JPG, PNG or WEBP images are allowed`);
  }
  if (file.size > auth.maxSizeMB * 1024 * 1024) {
    throw new Error(`${file.name}: must be smaller than ${auth.maxSizeMB} MB`);
  }

  const form = new FormData();
  form.append("file", file);
  form.append("fileName", file.name);
  for (const field of ["publicKey", "signature", "expire", "token", "folder"]) {
    form.append(field, auth[field]);
  }

  try {
    // Plain axios on purpose: our login token must not be sent to ImageKit
    const { data } = await axios.post(UPLOAD_URL, form, {
      onUploadProgress: ({ loaded, total }) => total && onProgress?.(Math.round((loaded / total) * 100)),
    });
    return { url: data.url, fileId: data.fileId };
  } catch {
    throw new Error(`${file.name}: upload failed, please try again`);
  }
};
