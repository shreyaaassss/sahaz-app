import { Router } from "express";
import { Trip } from "../models/Trip.js";
import { HttpError } from "../middleware/errorHandler.js";
import { ClientIdSchema, CreateTripSchema, UpdateTripStatusSchema } from "../validation/schemas.js";

export const tripsRouter = Router();

tripsRouter.get("/", async (req, res, next) => {
  try {
    const clientId = ClientIdSchema.parse(req.query.clientId);
    const trips = await Trip.find({ clientId }).sort({ at: -1 }).lean();
    res.json(trips);
  } catch (err) {
    next(err);
  }
});

tripsRouter.post("/", async (req, res, next) => {
  try {
    const payload = CreateTripSchema.parse(req.body);
    const existing = await Trip.findOne({ id: payload.id }).lean();
    if (existing) {
      return res.status(200).json(existing);
    }
    const created = await Trip.create(payload);
    res.status(201).json(created.toObject());
  } catch (err) {
    next(err);
  }
});

tripsRouter.patch("/:id", async (req, res, next) => {
  try {
    const { status } = UpdateTripStatusSchema.parse(req.body);
    const updated = await Trip.findOneAndUpdate(
      { id: req.params.id },
      { $set: { status } },
      { new: true, runValidators: true },
    ).lean();
    if (!updated) {
      throw new HttpError(404, "trip_not_found", `Trip ${req.params.id} not found`);
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

tripsRouter.delete("/:id", async (req, res, next) => {
  try {
    const deleted = await Trip.findOneAndDelete({ id: req.params.id }).lean();
    if (!deleted) {
      throw new HttpError(404, "trip_not_found", `Trip ${req.params.id} not found`);
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
