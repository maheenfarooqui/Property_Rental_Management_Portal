import mongoose from "mongoose";

export const INQUIRY_STATUSES = ["New", "Contacted", "Closed"];

const inquirySchema = new mongoose.Schema(
  {
    property: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true, index: true },
    tenant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    message: { type: String, required: [true, "Message is required"], trim: true, maxlength: 1000 },
    status: { type: String, enum: INQUIRY_STATUSES, default: "New", required: true },
    reply: { type: String, trim: true, maxlength: 1000, default: "" }, // the answer, shown to the tenant
    repliedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    repliedAt: { type: Date, default: null },
    // Staff only: controllers must not return this to tenants
    internalNotes: { type: String, trim: true, maxlength: 1000, default: "", select: false },
  },
  { timestamps: true }
);

export default mongoose.model("Inquiry", inquirySchema);
