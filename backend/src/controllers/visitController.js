import VisitRequest, { ACTIVE_STATUSES, BOOKED_STATUSES } from "../models/VisitRequest.js";
import AppError from "../utils/AppError.js";
import { isOpenForTenants } from "../utils/access.js";
import { parseVisitSlot } from "../utils/visitTime.js";
import { findOpenProperty, listRequests, findRequestForUpdate } from "../utils/tenantRequests.js";

// What an owner or agent may change each status to. Statuses not listed here are final.
const STAFF_TRANSITIONS = {
  Pending: ["Confirmed", "Rescheduled", "Rejected"],
  Confirmed: ["Rescheduled", "Rejected", "Completed"],
  Rescheduled: ["Confirmed", "Rescheduled", "Rejected", "Completed"],
};

const assertSlotIsOffered = (property, date, time) => {
  const day = property.visitSlots.find((slot) => slot.date === date);
  if (!day?.times.includes(time)) {
    throw new AppError(400, "The owner has not opened this date and time for visits");
  }
};

const assertSlotIsFree = async (propertyId, visitAt, ownVisitId) => {
  const booked = await VisitRequest.findOne({
    property: propertyId,
    visitAt,
    status: { $in: BOOKED_STATUSES },
  });
  if (booked && !booked._id.equals(ownVisitId)) {
    throw new AppError(409, "This time slot is already booked, please choose another time");
  }
};

// POST /api/visits  (Tenant)  body: { property, preferredDate, preferredTime, message }
export const createVisit = async (req, res) => {
  const { property: propertyId, preferredDate, preferredTime, message } = req.body || {};
  const property = await findOpenProperty(propertyId);
  const { date, visitAt } = parseVisitSlot(preferredDate, preferredTime);
  assertSlotIsOffered(property, preferredDate, preferredTime);

  const alreadyRequested = await VisitRequest.exists({
    property: property._id,
    tenant: req.user._id,
    status: { $in: ACTIVE_STATUSES },
  });
  if (alreadyRequested) {
    throw new AppError(409, "You already have an active visit request for this property");
  }

  await assertSlotIsFree(property._id, visitAt);

  const visit = await VisitRequest.create({
    property: property._id,
    tenant: req.user._id,
    preferredDate: date,
    preferredTime,
    visitAt,
    message,
  });

  const { internalNotes, ...data } = visit.toObject();
  res.status(201).json({ visit: data });
};

// GET /api/visits?status=  (Tenant: own, Owner/Agent: their properties, Admin: all)
export const getVisits = async (req, res) => {
  res.json({ visits: await listRequests(VisitRequest, req, [{ path: "repliedBy", select: "name role" }]) });
};

const applyStaffStatus = async (visit, property, body) => {
  const { status, rescheduledDate, rescheduledTime } = body;

  if (!STAFF_TRANSITIONS[visit.status]?.includes(status)) {
    throw new AppError(400, `A ${visit.status} visit cannot be changed to ${status}`);
  }
  if (["Confirmed", "Rescheduled"].includes(status) && !isOpenForTenants(property)) {
    throw new AppError(400, "This property is not approved and available, so the visit can only be rejected");
  }
  if (status === "Rescheduled") {
    const { date, visitAt } = parseVisitSlot(rescheduledDate, rescheduledTime);
    assertSlotIsOffered(property, rescheduledDate, rescheduledTime);
    visit.rescheduledDate = date;
    visit.rescheduledTime = rescheduledTime;
    visit.visitAt = visitAt;
  }

  const isPast = visit.visitAt <= new Date();
  if (status === "Confirmed" && isPast) {
    throw new AppError(400, "The visit time has already passed, please reschedule it");
  }
  if (status === "Completed" && !isPast) {
    throw new AppError(400, "A visit can only be completed after its time");
  }
  if (BOOKED_STATUSES.includes(status)) {
    await assertSlotIsFree(visit.property, visit.visitAt, visit._id);
  }
};

// An empty reply is only allowed together with a status, where it removes an outdated answer
const applyReply = (visit, reply, user, hasStatus) => {
  if (typeof reply !== "string" || (!reply.trim() && !hasStatus)) throw new AppError(400, "Please write a reply");
  if (visit.status === "Cancelled") throw new AppError(400, "This visit was cancelled by the tenant");

  const text = reply.trim();
  if (text === visit.reply) return;
  visit.reply = text;
  visit.repliedBy = text ? user._id : null;
  visit.repliedAt = text ? new Date() : null;
};

// PATCH /api/visits/:id/status  (Owner/Agent of the property, or the tenant who requested it)
// body: { status, rescheduledDate, rescheduledTime, reply, internalNotes }
export const updateVisitStatus = async (req, res) => {
  const { status, reply, internalNotes } = req.body || {};
  const { record: visit, property } = await findRequestForUpdate(VisitRequest, req.params.id, req.user);

  // Save only if the status is still the one checked here, in case the tenant
  // cancels at the same moment as the agent confirms
  visit.$where = { status: visit.status };

  if (req.user.role === "tenant") {
    if (status !== "Cancelled") throw new AppError(400, "You can only cancel your visit request");
    if (visit.status !== "Pending") throw new AppError(400, "Only a pending request can be cancelled");
    visit.status = status;
  } else {
    if (status === undefined && reply === undefined && internalNotes === undefined) {
      throw new AppError(400, "Status, reply or internal notes are required");
    }
    if (status !== undefined) {
      await applyStaffStatus(visit, property, req.body);
      visit.status = status;
      visit.reviewedBy = req.user._id;
    }
    if (reply !== undefined) applyReply(visit, reply, req.user, status !== undefined);
    if (internalNotes !== undefined) visit.internalNotes = internalNotes;
  }

  await visit.save();
  res.json({ visit });
};
