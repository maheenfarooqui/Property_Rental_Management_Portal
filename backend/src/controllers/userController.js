import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import pick from "../utils/pick.js";
import { verifyUploadedImage, deleteImages } from "../utils/imagekit.js";
import { containsText } from "../utils/queryHelpers.js";

const findUser = async (id) => {
  const user = await User.findById(id);
  if (!user) throw new AppError(404, "User not found");
  return user;
};

// GET /api/users?role=&search=  (Admin)
export const getUsers = async (req, res) => {
  const { role, search } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (search) filter.$or = [{ name: containsText(search) }, { email: containsText(search) }];

  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ users });
};

// POST /api/users  (Admin) - the only way to create another admin
export const createUser = async (req, res) => {
  const user = await User.create(pick(req.body, ["name", "email", "password", "phone", "role"]));
  res.status(201).json({ user });
};

// PUT /api/users/:id  (own profile, or any user for Admin)
// profileImageFileId: the id of a new ImageKit upload, or "" to remove the picture
export const updateUser = async (req, res) => {
  const isAdmin = req.user.role === "admin";
  const isSelf = req.user._id.equals(req.params.id);
  if (!isAdmin && !isSelf) throw new AppError(403, "You can only update your own profile");

  const user = await findUser(req.params.id);
  const updates = pick(req.body, isAdmin ? ["name", "phone", "email", "role"] : ["name", "phone"]);

  // Stops the last admin from locking everyone out of the admin panel
  if (isSelf && updates.role && updates.role !== user.role) {
    throw new AppError(400, "You cannot change your own role");
  }

  user.set(updates);

  const newFileId = req.body?.profileImageFileId;
  const oldFileId = user.profileImageFileId;
  const imageChanged = newFileId !== undefined && newFileId !== oldFileId;
  if (imageChanged) {
    const image = newFileId === "" ? { url: "", fileId: "" } : await verifyUploadedImage(newFileId);
    user.profileImageUrl = image.url;
    user.profileImageFileId = image.fileId;
  }

  await user.save();
  if (imageChanged && oldFileId) await deleteImages([oldFileId]);
  res.json({ user });
};

// PATCH /api/users/:id/status  (Admin)
export const updateUserStatus = async (req, res) => {
  const { isActive } = req.body || {};
  if (typeof isActive !== "boolean") throw new AppError(400, "isActive must be true or false");
  if (req.user._id.equals(req.params.id)) {
    throw new AppError(400, "You cannot change the status of your own account");
  }

  const user = await findUser(req.params.id);
  user.isActive = isActive;
  await user.save();
  res.json({ user });
};
