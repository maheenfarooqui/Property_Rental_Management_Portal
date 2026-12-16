import Assignment from "../models/Assignment.js";
import Property from "../models/Property.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { managedPropertyFilter, managesProperty } from "../utils/access.js";

// POST /api/assignments  (Admin, or Owner of the listing)  body: { property, agent }
export const assignAgent = async (req, res) => {
  const { property: propertyId, agent: agentId } = req.body || {};
  if (!propertyId || !agentId) throw new AppError(400, "Property and agent are required");

  const property = await Property.findById(propertyId);
  if (!property) throw new AppError(404, "Property not found");
  if (req.user.role !== "admin" && !managesProperty(property, req.user)) {
    throw new AppError(403, "You can only assign agents to your own properties");
  }

  const agent = await User.findById(agentId);
  if (agent?.role !== "agent" || !agent.isActive) {
    throw new AppError(400, "Please select an active agent");
  }
  if (property.assignedAgent?.equals(agent._id)) {
    throw new AppError(400, "This agent is already assigned to the property");
  }

  property.assignedAgent = agent._id;
  await property.save();

  const assignment = await Assignment.create({
    property: property._id,
    agent: agent._id,
    assignedBy: req.user._id,
  });
  res.status(201).json({ assignment });
};

// GET /api/assignments  (Admin: all, Owner: own properties, Agent: own assignments)
export const getAssignments = async (req, res) => {
  const { user } = req;
  const filter = {};
  if (user.role === "agent") filter.agent = user._id;
  if (user.role === "owner") {
    filter.property = { $in: await Property.find(managedPropertyFilter(user)).distinct("_id") };
  }

  const assignments = await Assignment.find(filter)
    .sort({ assignedAt: -1 })
    .populate("property", "title location assignedAgent")
    .populate("agent", "name email phone")
    .populate("assignedBy", "name role");
  res.json({ assignments });
};

// GET /api/assignments/agents  (Admin, Owner) - choices for the "assign agent" dropdown
export const getAvailableAgents = async (req, res) => {
  const agents = await User.find({ role: "agent", isActive: true })
    .select("name email phone profileImageUrl")
    .sort({ name: 1 });
  res.json({ agents });
};
