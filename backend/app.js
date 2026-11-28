import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import routes from "./routes/index.js";

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
if (process.env.NODE_ENV !== "production") app.use(morgan("dev"));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }));
app.use("/api", routes);

app.use((req, res) =>
  res
    .status(404)
    .json({ message: `Route not found: ${req.method} ${req.originalUrl}` }),
);
app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === 11000)
    return res
      .status(409)
      .json({ message: "A record with this value already exists" });
  if (err.name === "ValidationError")
    return res.status(400).json({ message: err.message });
  res
    .status(err.statusCode || 500)
    .json({ message: err.message || "Internal server error" });
});
export default app;
