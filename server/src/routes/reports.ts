import { Router } from "express";
import { BarrierReport } from "../models/BarrierReport.js";
import { HttpError } from "../middleware/errorHandler.js";
import { ClientIdSchema, CreateReportSchema } from "../validation/schemas.js";

export const reportsRouter = Router();

reportsRouter.get("/", async (req, res, next) => {
  try {
    const clientId = ClientIdSchema.parse(req.query.clientId);
    const reports = await BarrierReport.find({ clientId }).sort({ at: -1 }).lean();
    res.json(reports);
  } catch (err) {
    next(err);
  }
});

reportsRouter.post("/", async (req, res, next) => {
  try {
    const payload = CreateReportSchema.parse(req.body);
    const created = await BarrierReport.create(payload);
    res.status(201).json(created.toObject());
  } catch (err) {
    next(err);
  }
});

reportsRouter.delete("/:id", async (req, res, next) => {
  try {
    const deleted = await BarrierReport.findOneAndDelete({ id: req.params.id }).lean();
    if (!deleted) {
      throw new HttpError(404, "report_not_found", `Report ${req.params.id} not found`);
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
