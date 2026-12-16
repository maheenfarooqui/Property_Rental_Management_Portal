// Adds one agent and seven owners, each with an approved listing in Karachi.
// Needs SAMPLE_PASSWORD, the login password of these accounts. Run: npm run seed:sample
// Safe to run again: accounts and listings that already exist are left alone.
import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Assignment from "../models/Assignment.js";
import Property from "../models/Property.js";
import User from "../models/User.js";
import { getUploadAuth, verifyUploadedImage, deleteImages } from "../utils/imagekit.js";
import { parseVisitSchedule } from "../utils/visitTime.js";
import { agent, owners } from "./sampleData.js";

const VISIT_DAYS = 14;

const findOrCreateUser = async ({ name, email, phone }, role) =>
  (await User.findOne({ email })) ||
  User.create({ name, email, phone, role, password: process.env.SAMPLE_PASSWORD });

const uploadPhoto = async (photoId) => {
  const photo = await fetch(`https://images.unsplash.com/photo-${photoId}?w=1600&q=80&fm=jpg`);
  if (!photo.ok) throw new Error(`Photo ${photoId} could not be downloaded`);

  const auth = getUploadAuth();
  const form = new FormData();
  form.append("file", new Blob([await photo.arrayBuffer()], { type: "image/jpeg" }), "photo.jpg");
  form.append("fileName", "sample-listing.jpg");
  for (const field of ["publicKey", "signature", "expire", "token", "folder"]) {
    form.append(field, String(auth[field]));
  }

  const response = await fetch("https://upload.imagekit.io/api/v1/files/upload", { method: "POST", body: form });
  if (!response.ok) throw new Error(`ImageKit upload failed with status ${response.status}`);
  return (await response.json()).fileId;
};

// The same hours on each of the next days, starting tomorrow (Pakistan time)
const openDays = (times) => {
  const today = Date.now() + 5 * 60 * 60 * 1000;
  return parseVisitSchedule(
    Array.from({ length: VISIT_DAYS }, (_, i) => ({
      date: new Date(today + (i + 1) * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      times,
    }))
  );
};

const createListing = async ({ property, photos, visitTimes }, owner, agentUser) => {
  const fileIds = [];
  try {
    const images = [];
    for (const photoId of photos) {
      const fileId = await uploadPhoto(photoId);
      fileIds.push(fileId);
      images.push(await verifyUploadedImage(fileId));
    }
    const created = await Property.create({
      ...property,
      images,
      visitSlots: openDays(visitTimes),
      owner: owner._id,
      assignedAgent: agentUser._id,
      status: "Approved",
    });
    await Assignment.create({ property: created._id, agent: agentUser._id, assignedBy: owner._id });
  } catch (error) {
    if (!(await Property.exists({ owner: owner._id }))) await deleteImages(fileIds);
    throw error;
  }
};

try {
  if (!process.env.SAMPLE_PASSWORD) throw new Error("SAMPLE_PASSWORD is missing");
  await connectDB();

  const agentUser = await findOrCreateUser(agent, "agent");
  console.log(`Agent: ${agentUser.email}`);

  for (const data of owners) {
    const owner = await findOrCreateUser(data, "owner");
    if (await Property.exists({ owner: owner._id })) {
      console.log(`${owner.email} already has a listing, nothing changed`);
      continue;
    }
    await createListing(data, owner, agentUser);
    console.log(`${owner.email}: ${data.property.title}`);
  }
  console.log("Done");
} catch (error) {
  console.error(`Seed failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
