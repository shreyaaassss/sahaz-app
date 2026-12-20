import { Router } from "express";
import { UserProfile } from "../models/UserProfile.js";
import { Trip } from "../models/Trip.js";
import { BarrierReport } from "../models/BarrierReport.js";
import { DeliveryOrder } from "../models/DeliveryOrder.js";
import { ClientIdSchema, ProfileUpdateSchema } from "../validation/schemas.js";

export const profileRouter = Router();

profileRouter.get("/:clientId", async (req, res, next) => {
  try {
    const clientId = ClientIdSchema.parse(req.params.clientId);
    const doc = await UserProfile.findOneAndUpdate(
      { clientId },
      { $setOnInsert: { clientId } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    ).lean();
    res.json(doc);
  } catch (err) {
    next(err);
  }
});

profileRouter.put("/:clientId", async (req, res, next) => {
  try {
    const clientId = ClientIdSchema.parse(req.params.clientId);
    const body = ProfileUpdateSchema.parse(req.body);

    const setFields: Record<string, unknown> = {};
    if (body.onboarded !== undefined) setFields.onboarded = body.onboarded;
    if (body.profile?.name !== undefined) setFields["profile.name"] = body.profile.name;
    if (body.profile?.disabilities !== undefined) setFields["profile.disabilities"] = body.profile.disabilities;
    if (body.profile?.medical) {
      for (const [k, v] of Object.entries(body.profile.medical)) {
        if (v !== undefined) setFields[`profile.medical.${k}`] = v;
      }
    }
    if (body.settings) {
      for (const [k, v] of Object.entries(body.settings)) {
        if (v !== undefined) setFields[`settings.${k}`] = v;
      }
    }

    const doc = await UserProfile.findOneAndUpdate(
      { clientId },
      { $set: setFields, $setOnInsert: { clientId } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean();
    res.json(doc);
  } catch (err) {
    next(err);
  }
});

profileRouter.delete("/:clientId", async (req, res, next) => {
  try {
    const clientId = ClientIdSchema.parse(req.params.clientId);
    await Promise.all([
      UserProfile.deleteOne({ clientId }),
      Trip.deleteMany({ clientId }),
      BarrierReport.deleteMany({ clientId }),
      DeliveryOrder.deleteMany({ clientId }),
    ]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
