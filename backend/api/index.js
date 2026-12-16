// Entry point on Vercel. Locally src/server.js is used instead.
import app from "../src/app.js";
import connectDB from "../src/config/db.js";

// Kept between requests, so a running function connects only once
let connection;

export default async function handler(req, res) {
  try {
    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing");
    connection ??= connectDB();
    await connection;
  } catch (error) {
    connection = undefined; // try again on the next request
    console.error(`Startup failed: ${error.message}`);
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ message: "The server is not available right now, please try again" }));
  }
  return app(req, res);
}
