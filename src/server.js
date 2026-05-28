import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";

// Import routes
import authRoute from "./routes/authRoute.js";
import watchListRoute from "./routes/watchListRoute.js";
import { connectDB, disconnectDB } from "./config/db.js";
import { errorHandler, notFound } from "./utils/errorHandler.js";

await connectDB();
const app = express();
const PORT = process.env.PORT || 5002;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/api/v1", (req, res) => {
  res.send("Hello World!");
});

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/watchList", watchListRoute);

app.use(notFound);
app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

// Handle unhandled promise rejections (e.g., database connection errors)
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
  server.close(async () => {
    await disconnectDB();
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on("uncaughtException", async (err) => {
  console.error("Uncaught Exception:", err);
  await disconnectDB();
  process.exit(1);
});

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM received, shutting down gracefully");
  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
});
