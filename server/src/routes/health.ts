import { Router } from "express";
import mongoose from "mongoose";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  const readyState = mongoose.connection.readyState;
  const dbStatus = readyState === 1 ? "connected" : readyState === 2 ? "connecting" : "disconnected";
  res.json({
    ok: readyState === 1,
    service: "sahaz-api",
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
});
