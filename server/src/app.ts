import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { healthRouter } from "./routes/health.js";
import { extractRouter } from "./routes/extract.js";
import { profileRouter } from "./routes/profile.js";
import { tripsRouter } from "./routes/trips.js";
import { reportsRouter } from "./routes/reports.js";
import { ordersRouter } from "./routes/orders.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();
  const origin = process.env.CLIENT_ORIGIN || true;

  app.use(cors({ origin, credentials: true }));
  app.use(express.json({ limit: "5mb" }));

  app.use("/api/health", healthRouter);
  app.use("/api/extract", extractRouter);
  app.use("/api/profile", profileRouter);
  app.use("/api/trips", tripsRouter);
  app.use("/api/reports", reportsRouter);
  app.use("/api/orders", ordersRouter);

  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const clientDist = path.resolve(__dirname, "../../client/dist");
  if (process.env.NODE_ENV === "production" && fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(path.join(clientDist, "index.html"));
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
