import { connectDb, disconnectDb } from "../db.js";
import { requireEnv } from "../env.js";
import { CustomerDailyFee } from "../models/customerDailyFee.js";

const sample = [
  { date: "2025-01-05", customer: "JonyBGood", totalFees: 123.45 },
  { date: "2025-01-05", customer: "PaulMc", totalFees: 78.9 },
  { date: "2025-02-03", customer: "PaulMc", totalFees: 123.7 },
  { date: "2025-01-06", customer: "MsPresident", totalFees: 10.0 },
];

try {
  requireEnv();
  await connectDb();

  const ops = sample.map((doc) => ({
    updateOne: {
      filter: { date: doc.date, customer: doc.customer },
      update: { $set: { totalFees: doc.totalFees } },
      upsert: true,
    },
  }));

  const result = await CustomerDailyFee.bulkWrite(ops, { ordered: false });

  // eslint-disable-next-line no-console
  console.log(
    JSON.stringify(
      {
        inserted: result.upsertedCount ?? 0,
        updated: result.modifiedCount ?? 0,
        matched: result.matchedCount ?? 0,
      },
      null,
      2,
    ),
  );
} catch (err) {
  // eslint-disable-next-line no-console
  console.error("Seed fees failed:", err?.message ?? err);
  process.exitCode = 1;
} finally {
  await disconnectDb().catch(() => undefined);
}
