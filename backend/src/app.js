import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import propertyRoutes from "./routes/propertyRoutes.js";
import assignmentRoutes from "./routes/assignmentRoutes.js";
import inquiryRoutes from "./routes/inquiryRoutes.js";
import visitRoutes from "./routes/visitRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import statsRoutes from "./routes/statsRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(helmet()); // security headers, also hides that this is Express
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/inquiries", inquiryRoutes);
app.use("/api/visits", visitRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/stats", statsRoutes);

// Keep these last
app.use(notFound);
app.use(errorHandler);

export default app;
