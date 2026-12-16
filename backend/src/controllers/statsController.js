import User from "../models/User.js";
import Property from "../models/Property.js";
import Inquiry from "../models/Inquiry.js";
import VisitRequest from "../models/VisitRequest.js";

// Returns for example { total: 5, Pending: 2, Approved: 3 }
const countBy = async (Model, field) => {
  const groups = await Model.aggregate([{ $group: { _id: `$${field}`, count: { $sum: 1 } } }]);
  const counts = Object.fromEntries(groups.map((group) => [group._id, group.count]));
  return { total: groups.reduce((sum, group) => sum + group.count, 0), ...counts };
};

// GET /api/stats  (Admin)
export const getStats = async (req, res) => {
  const [users, properties, availability, inquiries, visits] = await Promise.all([
    countBy(User, "role"),
    countBy(Property, "status"),
    countBy(Property, "availability"),
    countBy(Inquiry, "status"),
    countBy(VisitRequest, "status"),
  ]);
  res.json({
    users,
    properties,
    availability,
    pendingApprovals: properties.Pending || 0,
    inquiries,
    visits,
  });
};
