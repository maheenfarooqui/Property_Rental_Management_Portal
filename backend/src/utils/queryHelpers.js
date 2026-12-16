import AppError from "./AppError.js";

// Reads a numeric query param. Missing or empty -> undefined, not a number -> 400
export const numberParam = (query, name) => {
  const value = query[name];
  if (value === undefined || value === "") return undefined;
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) throw new AppError(400, `Invalid value for ${name}`);
  return number;
};

// Case-insensitive "contains" search, with special regex characters escaped
export const containsText = (text) => ({
  $regex: String(text).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  $options: "i",
});
