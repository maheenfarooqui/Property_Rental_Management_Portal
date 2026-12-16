import mongoose from "mongoose";
import bcrypt from "bcryptjs";

export const USER_ROLES = ["admin", "owner", "agent", "tenant"];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true, maxlength: 80 },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    // select: false keeps the hash out of every query unless asked for with .select("+password")
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      validate: {
        // bcrypt silently ignores everything after 72 bytes
        validator: (value) => Buffer.byteLength(value) <= 72,
        message: "Password is too long",
      },
      select: false,
    },
    phone: { type: String, trim: true, default: "" },
    role: { type: String, enum: USER_ROLES, default: "tenant", required: true },
    profileImageUrl: { type: String, default: "" },
    profileImageFileId: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        delete ret.password;
        return ret;
      },
    },
  }
);

// Runs on save()/create() only, so never change a password with findByIdAndUpdate()
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};

export default mongoose.model("User", userSchema);
