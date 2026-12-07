import "express-async-errors";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import apiRoutes from "./routes/index.js";
import { csrfProtection } from "./middleware/csrf.js";

const app = express();
const webOrigins = new Set(
  (process.env.WEB_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => {
      const value = origin.trim();
      try {
        return new URL(value).origin;
      } catch {
        return value;
      }
    })
    .filter(Boolean),
);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
  }),
);
app.use(
  cors({
    origin(origin, callback) {
      callback(null, !origin || webOrigins.has(origin));
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
app.use("/api", (req, res, next) => {
  if (req.path === "/health" || mongoose.connection.readyState === 1)
    return next();
  return res
    .status(503)
    .json({ message: "The API is starting. Please try again in a moment." });
});
app.use(csrfProtection);
app.use(apiRoutes);
app.use("/api", (_req, res) =>
  res.status(404).json({ message: "API endpoint not found." }),
);
app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: "Unexpected server error." });
});

export default app;
