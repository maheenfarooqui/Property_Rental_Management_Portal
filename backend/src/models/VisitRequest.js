import mongoose from "mongoose";

export const VISIT_STATUSES = ["Pending", "Confirmed", "Rescheduled", "Rejected", "Cancelled", "Completed"];

export const ACTIVE_STATUSES = ["Pending", "Confirmed", "Rescheduled"];
export const BOOKED_STATUSES = ["Confirmed", "Rescheduled"]; // these hold the time slot

// Visits are in one-hour slots that start on the hour
const TIME_FORMAT = [/^([01]\d|2[0-3]):00$/, "Time must be a full hour, such as 14:00"];

const visitRequestSchema = new mongoose.Schema(
  {
    property: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true, index: true },
    tenant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    preferredDate: { type: Date, required: [true, "Preferred date is required"] },
    preferredTime: { type: String, required: [true, "Preferred time is required"], match: TIME_FORMAT },
    // Exact moment of the visit: the preferred slot, or the new one after a reschedule
    visitAt: { type: Date, required: true },
    message: { type: String, trim: true, maxlength: 1000, default: "" },
    status: { type: String, enum: VISIT_STATUSES, default: "Pending" },
    // Kept separate so the tenant's original choice is not lost on reschedule
    rescheduledDate: {
      type: Date,
      required: [
        function () {
          return this.status === "Rescheduled";
        },
        "New date is required when rescheduling",
      ],
    },
    rescheduledTime: {
      type: String,
      match: TIME_FORMAT,
      required: [
        function () {
          return this.status === "Rescheduled";
        },
        "New time is required when rescheduling",
      ],
    },
    reply: { type: String, trim: true, maxlength: 1000, default: "" }, // the answer, shown to the tenant
    repliedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    repliedAt: { type: Date, default: null },
    // Staff only: controllers must not return this to tenants
    internalNotes: { type: String, trim: true, maxlength: 1000, default: "", select: false },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

// The database itself refuses duplicates, even when two requests arrive at the same moment
visitRequestSchema.index(
  { property: 1, tenant: 1 },
  { name: "one_active_per_tenant", unique: true, partialFilterExpression: { status: { $in: ACTIVE_STATUSES } } }
);
visitRequestSchema.index(
  { property: 1, visitAt: 1 },
  { name: "one_booking_per_slot", unique: true, partialFilterExpression: { status: { $in: BOOKED_STATUSES } } }
);

export default mongoose.model("VisitRequest", visitRequestSchema);
