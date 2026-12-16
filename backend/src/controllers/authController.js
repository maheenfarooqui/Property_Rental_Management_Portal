import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import generateToken from "../utils/generateToken.js";
import { agent, owners } from "../seed/sampleData.js";

const PUBLIC_ROLES = ["owner", "agent", "tenant"];

// The sample accounts that anyone may open without a password
const DEMO_EMAILS = new Map([
  ["owner", owners[0].email],
  ["agent", agent.email],
]);

// POST /api/auth/register
export const register = async (req, res) => {
  // Only these fields are read, so isActive etc. cannot be set from outside
  const { name, email, password, phone, role = "tenant" } = req.body || {};

  if (!PUBLIC_ROLES.includes(role)) {
    throw new AppError(400, "Role must be owner, agent or tenant");
  }

  const user = await User.create({ name, email, password, phone, role });
  res.status(201).json({ token: generateToken(user._id), user });
};

// POST /api/auth/login
export const login = async (req, res) => {
  const { email, password } = req.body || {};

  // The string check also blocks query objects such as { "$ne": null }
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    throw new AppError(400, "Email and password are required");
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError(401, "Invalid email or password");
  }
  if (!user.isActive) throw new AppError(403, "Your account is suspended");

  res.json({ token: generateToken(user._id), user });
};

// POST /api/auth/demo  body: { role: "owner" | "agent" }
// The accounts come from "npm run seed:sample"
export const demoLogin = async (req, res) => {
  const role = req.body?.role;
  if (!DEMO_EMAILS.has(role)) throw new AppError(400, "Demo role must be owner or agent");

  // The role is checked too, so an account that was given more rights is never opened
  const user = await User.findOne({ email: DEMO_EMAILS.get(role), role, isActive: true });
  if (!user) throw new AppError(404, "This demo account is not available right now");

  res.json({ token: generateToken(user._id), user });
};

// GET /api/auth/me
export const getMe = (req, res) => {
  res.json({ user: req.user });
};
