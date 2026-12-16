import mongoose from "mongoose";

// History of agent assignments. The current agent is Property.assignedAgent.
const assignmentSchema = new mongoose.Schema({
  property: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true, index: true },
  agent: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  assignedAt: { type: Date, default: Date.now },
});

export default mongoose.model("Assignment", assignmentSchema);
