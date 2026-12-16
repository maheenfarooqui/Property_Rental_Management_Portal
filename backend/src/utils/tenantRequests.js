// Shared by inquiries and visit requests: both belong to a tenant and to a property
import Property from "../models/Property.js";
import AppError from "./AppError.js";
import { managedPropertyFilter, managesProperty, isOpenForTenants } from "./access.js";

export const findOpenProperty = async (propertyId) => {
  if (!propertyId) throw new AppError(400, "Property is required");
  const property = await Property.findById(propertyId);
  if (!property || property.status !== "Approved") throw new AppError(404, "Property not found");
  if (!isOpenForTenants(property)) throw new AppError(400, "This property is not available");
  return property;
};

// Lists only what the user may see. Internal notes are added for everyone except tenants.
export const listRequests = async (Model, req, extraPopulate = []) => {
  const { user, query } = req;
  const filter = {};
  if (query.status) filter.status = query.status;

  if (user.role === "tenant") {
    filter.tenant = user._id;
  } else if (user.role !== "admin") {
    filter.property = { $in: await Property.find(managedPropertyFilter(user)).distinct("_id") };
  }

  const request = Model.find(filter)
    .sort({ createdAt: -1 })
    .populate({
      path: "property",
      select: "title location rent images status availability owner assignedAgent",
      populate: [
        { path: "owner", select: "name" },
        { path: "assignedAgent", select: "name" },
      ],
    })
    .populate(extraPopulate);

  if (user.role !== "tenant") request.select("+internalNotes").populate("tenant", "name email phone");
  return request;
};

// Loads one record for updating, if the user is its tenant or manages its property
export const findRequestForUpdate = async (Model, id, user) => {
  const isTenant = user.role === "tenant";
  const record = await Model.findById(id).select(isTenant ? "" : "+internalNotes");
  if (!record) throw new AppError(404, "Request not found");

  const property = await Property.findById(record.property);
  const allowed = isTenant
    ? record.tenant.equals(user._id)
    : Boolean(property) && managesProperty(property, user);
  if (!allowed) throw new AppError(403, "You are not allowed to update this request");

  return { record, property };
};
