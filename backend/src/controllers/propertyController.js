import Property, { AVAILABILITY_OPTIONS } from "../models/Property.js";
import Inquiry from "../models/Inquiry.js";
import VisitRequest, { BOOKED_STATUSES } from "../models/VisitRequest.js";
import Assignment from "../models/Assignment.js";
import AppError from "../utils/AppError.js";
import pick from "../utils/pick.js";
import { managedPropertyFilter, managesProperty, isOpenForTenants } from "../utils/access.js";
import { verifyUploadedImage, deleteImages } from "../utils/imagekit.js";
import { parseVisitSchedule, filterSchedule } from "../utils/visitTime.js";
import { numberParam, containsText } from "../utils/queryHelpers.js";

// Fields an owner may write. status, owner and assignedAgent are left out on purpose,
// and images go through resolveImages() instead.
const EDITABLE_FIELDS = [
  "title",
  "description",
  "propertyType",
  "rent",
  "location",
  "bedrooms",
  "bathrooms",
  "area",
  "amenities",
];

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  rentAsc: { rent: 1, _id: 1 },
  rentDesc: { rent: -1, _id: 1 },
};

const MAX_IMAGES = 10;
const PUBLIC_USER_FIELDS = "name profileImageUrl";
const CONTACT_USER_FIELDS = "name email phone profileImageUrl";

const findProperty = async (id) => {
  const property = await Property.findById(id);
  if (!property) throw new AppError(404, "Property not found");
  return property;
};

const findOwnProperty = async (id, user) => {
  const property = await findProperty(id);
  if (!property.owner.equals(user._id)) {
    throw new AppError(403, "You can only manage your own properties");
  }
  return property;
};

// Turns the requested [{ fileId }] list into images to store. Images already on the
// listing are kept as they are, new ones are verified with ImageKit.
const resolveImages = (requested, current = []) => {
  if (!Array.isArray(requested)) throw new AppError(400, "Images must be a list");
  if (requested.length > MAX_IMAGES) {
    throw new AppError(400, `A listing can have at most ${MAX_IMAGES} images`);
  }

  const fileIds = requested.map((image) => image?.fileId);
  if (new Set(fileIds).size !== fileIds.length) {
    throw new AppError(400, "The same image was added twice");
  }

  return Promise.all(
    fileIds.map((fileId) => {
      const existing = current.find((image) => image.fileId === fileId);
      return existing ? { url: existing.url, fileId } : verifyUploadedImage(fileId);
    })
  );
};

// POST /api/properties  (Owner)
export const createProperty = async (req, res) => {
  const property = new Property({
    ...pick(req.body, EDITABLE_FIELDS),
    owner: req.user._id,
  });
  if (req.body?.visitSlots !== undefined) {
    property.visitSlots = parseVisitSchedule(req.body.visitSlots);
  }
  await property.validate(); // cheap checks first, before calling ImageKit

  if (req.body.images !== undefined) property.images = await resolveImages(req.body.images);
  await property.save();
  res.status(201).json({ property });
};

// GET /api/properties?location=&type=&bedrooms=&minRent=&maxRent=&sort=&page=&limit=  (Public)
export const getProperties = async (req, res) => {
  const { location, type, sort } = req.query;
  const bedrooms = numberParam(req.query, "bedrooms");
  const minRent = numberParam(req.query, "minRent");
  const maxRent = numberParam(req.query, "maxRent");
  const page = Math.min(100000, Math.max(1, Math.floor(numberParam(req.query, "page") ?? 1)));
  const limit = Math.min(50, Math.max(1, Math.floor(numberParam(req.query, "limit") ?? 12)));

  const filter = { status: "Approved", availability: "Available" };
  if (location) filter.location = containsText(location);
  if (type) filter.propertyType = type;
  if (bedrooms !== undefined) filter.bedrooms = bedrooms;
  if (minRent !== undefined || maxRent !== undefined) {
    filter.rent = {
      ...(minRent !== undefined && { $gte: minRent }),
      ...(maxRent !== undefined && { $lte: maxRent }),
    };
  }

  const [properties, total] = await Promise.all([
    Property.find(filter)
      .select("-visitSlots")
      .sort(Object.hasOwn(SORT_OPTIONS, sort) ? SORT_OPTIONS[sort] : SORT_OPTIONS.newest)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("owner", PUBLIC_USER_FIELDS),
    Property.countDocuments(filter),
  ]);

  res.json({ properties, total, page, pages: Math.ceil(total / limit) });
};

// GET /api/properties/manage?status=  (Admin: all, Owner: own, Agent: assigned)
export const getManagedProperties = async (req, res) => {
  const filter = managedPropertyFilter(req.user);
  if (req.query.status) filter.status = req.query.status;

  const properties = await Property.find(filter)
    .sort({ createdAt: -1 })
    .populate("owner", CONTACT_USER_FIELDS)
    .populate("assignedAgent", CONTACT_USER_FIELDS);
  res.json({ properties });
};

// The slots a tenant can still request: in the future and not booked by someone else
const getFreeSlots = async (property) => {
  if (!isOpenForTenants(property)) return [];

  const now = new Date();
  const booked = await VisitRequest.find({
    property: property._id,
    status: { $in: BOOKED_STATUSES },
    visitAt: { $gt: now },
  }).select("visitAt");
  const bookedTimes = new Set(booked.map((visit) => visit.visitAt.getTime()));

  return filterSchedule(
    property.visitSlots,
    (visitAt) => visitAt > now && !bookedTimes.has(visitAt.getTime())
  );
};

// GET /api/properties/:id  (Public when approved, otherwise only admin, its owner or its agent)
export const getPropertyById = async (req, res) => {
  const property = await findProperty(req.params.id);
  const { user } = req;

  const isStaff = user?.role === "admin" || managesProperty(property, user);

  // 404 rather than 403, so outsiders cannot tell that the listing exists
  if (property.status !== "Approved" && !isStaff) throw new AppError(404, "Property not found");

  const userFields = isStaff ? CONTACT_USER_FIELDS : PUBLIC_USER_FIELDS;
  await property.populate([
    { path: "owner", select: userFields },
    { path: "assignedAgent", select: userFields },
  ]);

  // Owner, agent and admin see every upcoming slot, tenants and guests only the free ones
  const data = property.toJSON();
  if (!isStaff) data.visitSlots = await getFreeSlots(property);
  res.json({ property: data });
};

// PUT /api/properties/:id  (Owner of the listing)
export const updateProperty = async (req, res) => {
  const property = await findOwnProperty(req.params.id, req.user);

  property.set(pick(req.body, EDITABLE_FIELDS));
  await property.validate();

  const oldFileIds = property.images.map((image) => image.fileId);
  if (req.body?.images !== undefined) {
    const images = await resolveImages(req.body.images, property.images);
    const changed = images.map((image) => image.fileId).join() !== oldFileIds.join();
    if (changed) property.images = images;
  }

  // Changed content needs a fresh approval, otherwise an approved listing could be rewritten freely
  if (property.isModified()) property.status = "Pending";
  await property.save();

  const keptFileIds = property.images.map((image) => image.fileId);
  await deleteImages(oldFileIds.filter((fileId) => !keptFileIds.includes(fileId)));
  res.json({ property });
};

// DELETE /api/properties/:id  (Owner of the listing, or Admin)
export const deleteProperty = async (req, res) => {
  const property =
    req.user.role === "admin"
      ? await findProperty(req.params.id)
      : await findOwnProperty(req.params.id, req.user);

  // Remove related records too, so none are left pointing to a missing property
  await Promise.all([
    Inquiry.deleteMany({ property: property._id }),
    VisitRequest.deleteMany({ property: property._id }),
    Assignment.deleteMany({ property: property._id }),
  ]);
  await property.deleteOne();
  await deleteImages(property.images.map((image) => image.fileId));
  res.json({ message: "Property deleted" });
};

// PATCH /api/properties/:id/review  (Admin)
export const reviewProperty = async (req, res) => {
  const { status } = req.body || {};
  if (!["Approved", "Rejected"].includes(status)) {
    throw new AppError(400, "Status must be Approved or Rejected");
  }

  const property = await findProperty(req.params.id);
  property.status = status;
  await property.save();
  res.json({ property });
};

// PATCH /api/properties/:id/availability  (Owner of the listing)
export const updateAvailability = async (req, res) => {
  const { availability } = req.body || {};
  if (!AVAILABILITY_OPTIONS.includes(availability)) {
    throw new AppError(400, `Availability must be one of: ${AVAILABILITY_OPTIONS.join(", ")}`);
  }

  const property = await findOwnProperty(req.params.id, req.user);
  property.availability = availability;
  await property.save();
  res.json({ property });
};

// PATCH /api/properties/:id/visit-slots  (Owner of the listing)
// body: { visitSlots: [{ date, times }] } replaces the whole schedule, [] closes all visits.
// Separate from PUT, because changing visit times does not need a new approval.
export const updateVisitSlots = async (req, res) => {
  const property = await findOwnProperty(req.params.id, req.user);
  property.visitSlots = parseVisitSchedule(req.body?.visitSlots);
  await property.save();
  res.json({ property });
};
