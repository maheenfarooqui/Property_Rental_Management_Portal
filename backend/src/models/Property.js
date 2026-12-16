import mongoose from "mongoose";
import { filterSchedule } from "../utils/visitTime.js";

export const PROPERTY_TYPES = ["House", "Apartment", "Room", "Portion", "Shop", "Office"];
export const PROPERTY_STATUSES = ["Pending", "Approved", "Rejected"];
export const AVAILABILITY_OPTIONS = ["Available", "Rented", "Unavailable"];

const WHOLE_NUMBER = { validator: Number.isInteger, message: "{PATH} must be a whole number" };

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    fileId: { type: String, required: true }, // needed to delete the image from ImageKit
  },
  { _id: false }
);

// Dates are plain "YYYY-MM-DD" text, so they can never shift with the time zone
const visitDaySchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    times: [{ type: String, required: true }],
  },
  { _id: false }
);

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required"], trim: true, maxlength: 120 },
    description: { type: String, required: [true, "Description is required"], trim: true, maxlength: 3000 },
    propertyType: { type: String, required: [true, "Property type is required"], enum: PROPERTY_TYPES },
    rent: { type: Number, required: [true, "Rent is required"], min: [1, "Rent must be greater than 0"] },
    location: { type: String, required: [true, "Location is required"], trim: true },
    bedrooms: { type: Number, required: [true, "Bedrooms is required"], min: [0, "Bedrooms cannot be negative"], validate: WHOLE_NUMBER },
    bathrooms: { type: Number, required: [true, "Bathrooms is required"], min: [0, "Bathrooms cannot be negative"], validate: WHOLE_NUMBER },
    area: { type: Number, required: [true, "Area is required"], min: [1, "Area must be greater than 0"] }, // sq ft
    amenities: [{ type: String, trim: true }],
    images: [imageSchema],
    visitSlots: [visitDaySchema], // when the owner allows visits
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    assignedAgent: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    status: { type: String, enum: PROPERTY_STATUSES, default: "Pending" },
    availability: { type: String, enum: AVAILABILITY_OPTIONS, default: "Available" },
  },
  {
    timestamps: true,
    toJSON: {
      // Slots that have passed are never sent to anyone
      transform: (doc, ret) => {
        if (ret.visitSlots) {
          const now = new Date();
          ret.visitSlots = filterSchedule(ret.visitSlots, (visitAt) => visitAt > now);
        }
        return ret;
      },
    },
  }
);

// Public search always filters on status + availability, then usually rent
propertySchema.index({ status: 1, availability: 1, rent: 1 });

export default mongoose.model("Property", propertySchema);
