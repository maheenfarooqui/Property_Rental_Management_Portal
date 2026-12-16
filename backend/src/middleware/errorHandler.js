import AppError from "../utils/AppError.js";

export const notFound = (req, res, next) => {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// Express recognises an error handler by its four arguments
export const errorHandler = (err, req, res, next) => {
  let statusCode = 500;
  let message = "Something went wrong on the server";

  if (err instanceof AppError) {
    ({ statusCode, message } = err);
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => (e.name === "CastError" ? `Invalid value for ${e.path}` : e.message))
      .join(", ");
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.name === "DocumentNotFoundError") {
    statusCode = 409;
    message = "This record was just changed by someone else, please refresh";
  } else if (err.code === 11000) {
    statusCode = 409;
    const fields = Object.keys(err.keyPattern || {});
    message =
      fields.length === 1
        ? `This ${fields[0]} is already in use`
        : "This was already saved or booked, please refresh";
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Request body is not valid JSON";
  } else if (err.type === "entity.too.large") {
    statusCode = 413;
    message = "Request is too large";
  } else if (err.status >= 400 && err.status < 500) {
    // Other bad requests noticed by Express itself, such as a broken URL
    statusCode = err.status;
    message = "Invalid request";
  } else {
    console.error(err);
  }

  res.status(statusCode).json({ message });
};
