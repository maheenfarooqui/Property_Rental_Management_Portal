import Inquiry from "../models/Inquiry.js";
import AppError from "../utils/AppError.js";
import { findOpenProperty, listRequests, findRequestForUpdate } from "../utils/tenantRequests.js";

// POST /api/inquiries  (Tenant)  body: { property, message }
export const createInquiry = async (req, res) => {
  const property = await findOpenProperty(req.body?.property);
  const inquiry = await Inquiry.create({
    property: property._id,
    tenant: req.user._id,
    message: req.body.message,
  });

  const { internalNotes, ...data } = inquiry.toObject();
  res.status(201).json({ inquiry: data });
};

// GET /api/inquiries?status=  (Tenant: own, Owner/Agent: their properties, Admin: all)
export const getInquiries = async (req, res) => {
  res.json({ inquiries: await listRequests(Inquiry, req, [{ path: "repliedBy", select: "name role" }]) });
};

// PATCH /api/inquiries/:id/status  (Owner/Agent of the property, or the tenant who sent it)
// body: { status, reply, internalNotes }. A reply also moves a new inquiry to Contacted.
export const updateInquiryStatus = async (req, res) => {
  const { status, reply, internalNotes } = req.body || {};
  const { record: inquiry } = await findRequestForUpdate(Inquiry, req.params.id, req.user);

  if (req.user.role === "tenant") {
    if (status !== "Closed") throw new AppError(400, "You can only close your inquiry");
  } else {
    if (status === undefined && reply === undefined && internalNotes === undefined) {
      throw new AppError(400, "Status, reply or internal notes are required");
    }
    if (reply !== undefined) {
      if (typeof reply !== "string" || !reply.trim()) throw new AppError(400, "Please write an answer");
      if (inquiry.status === "Closed") throw new AppError(400, "This inquiry is closed");
      inquiry.reply = reply;
      inquiry.repliedBy = req.user._id;
      inquiry.repliedAt = new Date();
      if (inquiry.status === "New") inquiry.status = "Contacted";
    }
    if (internalNotes !== undefined) inquiry.internalNotes = internalNotes;
  }

  if (status !== undefined) inquiry.status = status;
  await inquiry.save();
  res.json({ inquiry });
};
