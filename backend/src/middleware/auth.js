import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";

// Requires a valid token. The user is loaded on every request, so suspending
// an account or changing its role takes effect immediately.
export const protect = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) throw new AppError(401, "Please login to continue");

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new AppError(401, "Session is invalid or expired, please login again");
  }

  const user = await User.findById(payload.id);
  if (!user) throw new AppError(401, "This account no longer exists");
  if (!user.isActive) throw new AppError(403, "Your account is suspended");

  req.user = user;
  next();
};

// For public routes that show more to logged-in users: no token means guest
export const optionalAuth = (req, res, next) =>
  req.headers.authorization ? protect(req, res, next) : next();

// Use after protect: authorize("admin", "owner")
export const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new AppError(403, "You are not allowed to do this");
    }
    next();
  };
