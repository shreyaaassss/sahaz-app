import { Router } from "express";
import { DeliveryOrder } from "../models/DeliveryOrder.js";
import { HttpError } from "../middleware/errorHandler.js";
import { ClientIdSchema, CreateOrderSchema, UpdateOrderStatusSchema } from "../validation/schemas.js";

export const ordersRouter = Router();

ordersRouter.get("/", async (req, res, next) => {
  try {
    const clientId = ClientIdSchema.parse(req.query.clientId);
    const orders = await DeliveryOrder.find({ clientId }).sort({ at: -1 }).lean();
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

ordersRouter.post("/", async (req, res, next) => {
  try {
    const payload = CreateOrderSchema.parse(req.body);
    const created = await DeliveryOrder.create(payload);
    res.status(201).json(created.toObject());
  } catch (err) {
    next(err);
  }
});

ordersRouter.patch("/:id", async (req, res, next) => {
  try {
    const { status } = UpdateOrderStatusSchema.parse(req.body);
    const updated = await DeliveryOrder.findOneAndUpdate(
      { id: req.params.id },
      { $set: { status } },
      { new: true, runValidators: true },
    ).lean();
    if (!updated) {
      throw new HttpError(404, "order_not_found", `Order ${req.params.id} not found`);
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});
