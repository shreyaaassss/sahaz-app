import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { connectDB, disconnectDB } from "../src/config/db.js";

const TEST_CLIENT = `test-client-${Date.now()}`;
const app = createApp();

beforeAll(async () => {
  await connectDB(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/sahaz_test");
});

afterAll(async () => {
  await request(app).delete(`/api/profile/${TEST_CLIENT}`);
  await disconnectDB();
});

describe("Sahaz Express + MongoDB API", () => {
  it("GET /api/health returns connected status", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.database).toBe("connected");
  });

  it("GET/PUT /api/profile/:clientId creates and updates user profile & settings", async () => {
    const initial = await request(app).get(`/api/profile/${TEST_CLIENT}`);
    expect(initial.status).toBe(200);
    expect(initial.body.clientId).toBe(TEST_CLIENT);
    expect(initial.body.onboarded).toBe(false);

    const updated = await request(app)
      .put(`/api/profile/${TEST_CLIENT}`)
      .send({
        onboarded: true,
        profile: { name: "Asha", disabilities: ["mobility"], medical: { bloodGroup: "O+" } },
        settings: { lang: "hi", highContrast: true },
      });
    expect(updated.status).toBe(200);
    expect(updated.body.onboarded).toBe(true);
    expect(updated.body.profile.name).toBe("Asha");
    expect(updated.body.profile.medical.bloodGroup).toBe("O+");
    expect(updated.body.settings.lang).toBe("hi");
  });

  it("POST/GET/PATCH /api/trips persists and cancels trips", async () => {
    const tripId = `trip-${Date.now()}`;
    const created = await request(app)
      .post("/api/trips")
      .send({
        clientId: TEST_CLIENT,
        id: tripId,
        at: Date.now(),
        plan: { destination: "Ruby Hall Clinic", date: "2026-12-21", time: "09:30" },
        bookings: [{ kind: "cab", provider: "Sahaz Ramp Cab", ref: "SZ-101" }],
      });
    expect(created.status).toBe(201);
    expect(created.body.status).toBe("active");

    const list = await request(app).get(`/api/trips?clientId=${TEST_CLIENT}`);
    expect(list.status).toBe(200);
    expect(list.body.some((t: { id: string }) => t.id === tripId)).toBe(true);

    const cancelled = await request(app).patch(`/api/trips/${tripId}`).send({ status: "cancelled" });
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.status).toBe("cancelled");
  });

  it("PATCH /api/trips/nonexistent-id returns 404 (trip_not_found)", async () => {
    const response = await request(app)
      .patch("/api/trips/nonexistent-id")
      .send({ status: "cancelled" });
    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({
      error: "trip_not_found",
      message: expect.stringContaining("Trip nonexistent-id not found"),
    });
  });

  it("POST/GET /api/reports validates input and stores barrier reports", async () => {
    const invalid = await request(app)
      .post("/api/reports")
      .send({ clientId: TEST_CLIENT, id: "bad", at: Date.now(), place: "", barrier: "stairs" });
    expect(invalid.status).toBe(400);
    expect(invalid.body.error).toBe("validation_error");

    const reportId = `rep-${Date.now()}`;
    const created = await request(app)
      .post("/api/reports")
      .send({
        clientId: TEST_CLIENT,
        id: reportId,
        at: Date.now(),
        place: "Pune Station Gate 2",
        barrier: "lift",
        details: "Lift out of order",
      });
    expect(created.status).toBe(201);
    expect(created.body.place).toBe("Pune Station Gate 2");
  });

  it("POST/GET/PATCH /api/orders stores and cancels delivery orders", async () => {
    const orderId = `ord-${Date.now()}`;
    const created = await request(app)
      .post("/api/orders")
      .send({
        clientId: TEST_CLIENT,
        id: orderId,
        at: Date.now(),
        kind: "medicine",
        items: "Paracetamol 500mg",
        address: "12 MG Road",
        slot: "todayEvening",
      });
    expect(created.status).toBe(201);

    const cancelled = await request(app).patch(`/api/orders/${orderId}`).send({ status: "cancelled" });
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.status).toBe("cancelled");
  });

  it("POST /api/extract returns 503 when OPENAI_API_KEY is unset (fallback trigger)", async () => {
    const prev = process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_API_KEY;
    const res = await request(app)
      .post("/api/extract")
      .send({ text: "hospital tomorrow", today: "2026-12-20", tomorrow: "2026-12-21" });
    if (prev) process.env.OPENAI_API_KEY = prev;
    expect(res.status).toBe(503);
    expect(res.body.error).toBe("no_key");
  });
});
