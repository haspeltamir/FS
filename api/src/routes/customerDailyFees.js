import { Router } from "express";
import { CustomerDailyFee } from "../models/customerDailyFee.js";

export const customerDailyFeesRouter = Router();

// GET /customerDailyFees
// Simple listing endpoint (not required by spec, but helps verify stored data).
customerDailyFeesRouter.get("/customerDailyFees", async (req, res, next) => {
  try {
    const date = typeof req.query.date === "string" ? req.query.date.trim() : "";
    const customer =
      typeof req.query.customer === "string" ? req.query.customer.trim() : "";

    const filter = {};
    if (date) filter.date = date;
    if (customer) filter.customer = customer;

    const items = await CustomerDailyFee.find(
      filter,
      { _id: 0, date: 1, customer: 1, totalFees: 1 },
    )
      .sort({ date: 1, customer: 1 })
      .lean();

    res.json({ items });
  } catch (err) {
    next(err);
  }
});

function isIsoDateOnly(value) {
  // YYYY-MM-DD
  if (typeof value !== "string") return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return false;
  
  const [y, m, d] = value.split("-").map((x) => Number.parseInt(x, 10));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() + 1 === m &&
    date.getUTCDate() === d
  );
}


//תזכורת לעצמי, להסביר למה
function validatePayload(body) {
  if (!Array.isArray(body)) {
    return { ok: false, errors: [{ path: "$", message: "Body must be an array" }] };
  }

  const errors = [];
  for (let i = 0; i < body.length; i++) {
    const row = body[i];
    if (!row || typeof row !== "object") {
      errors.push({ path: `[${i}]`, message: "Item must be an object" });
      continue;
    }

    if (!isIsoDateOnly(row.date)) {
      errors.push({ path: `[${i}].date`, message: "date must be YYYY-MM-DD" });
    }

    const customerValue =
      (typeof row.customerId === "string" && row.customerId) ||
      (typeof row.customer === "string" && row.customer) ||
      "";

    if (typeof customerValue !== "string" || customerValue.trim().length === 0) {
      errors.push({
        path: `[${i}].customerId`,
        message: "customerId (or customer) must be a non-empty string",
      });
    }

    if (typeof row.totalFees !== "number" || !Number.isFinite(row.totalFees)) {
      errors.push({
        path: `[${i}].totalFees`,
        message: "totalFees must be a finite number",
      });
    }
  }

  if (errors.length) return { ok: false, errors };
  return { ok: true };
}

// POST /customerDailyFees
// Accepts: [{ date, customer, totalFees }, ...]
// Persists with upsert by (date, customer)
customerDailyFeesRouter.post("/customerDailyFees", async (req, res, next) => {
  try {
    const validation = validatePayload(req.body);
    if (!validation.ok) {
      return res.status(400).json({ errors: validation.errors });
    }

    // De-duplicate within request (last wins). Duplicates are counted as skipped.
    const deduped = new Map();
    let skipped = 0;

    for (const item of req.body) {
      const date = item.date.trim();
      const customer = (
        (typeof item.customerId === "string" && item.customerId) ||
        (typeof item.customer === "string" && item.customer) ||
        ""
      ).trim();
      const key = `${date}__${customer}`;

      if (deduped.has(key)) skipped++;
      deduped.set(key, { date, customer, totalFees: item.totalFees });
    }

    const ops = Array.from(deduped.values()).map((doc) => ({
      updateOne: {
        filter: { date: doc.date, customer: doc.customer },
        update: { $set: { totalFees: doc.totalFees } },
        upsert: true,
      },
    }));

    if (ops.length === 0) {
      return res.json({ inserted: 0, updated: 0, skipped });
    }

    const result = await CustomerDailyFee.bulkWrite(ops, { ordered: false });

    const inserted = result.upsertedCount ?? 0;
    const updated = result.modifiedCount ?? 0;
    const matched = result.matchedCount ?? 0;

    // matched = existing docs that matched filter (not including upserts)
    // updated = those that actually changed totalFees
    skipped += Math.max(0, matched - updated);

    return res.json({ inserted, updated, skipped });
  } catch (err) {
    next(err);
  }
});
