import { connectDb, disconnectDb } from "../db.js";
import { requireEnv } from "../env.js";
import { CustomerDailyFee } from "../models/customerDailyFee.js";

try {
  requireEnv();
  await connectDb();

  // Keep the most recently updated doc for each (date, customer).
  const docs = await CustomerDailyFee.find({}, { _id: 1, date: 1, customer: 1, updatedAt: 1 })
    .sort({ date: 1, customer: 1, updatedAt: -1, _id: -1 })
    .lean();

  const seen = new Set();
  const toDelete = [];

  for (const d of docs) {
    const key = `${d.date}__${d.customer}`;
    if (seen.has(key)) toDelete.push(d._id);
    else seen.add(key);
  }

  if (toDelete.length === 0) {
    // eslint-disable-next-line no-console
    console.log("No duplicates found.");
    process.exit(0);
  }

  const result = await CustomerDailyFee.deleteMany({ _id: { $in: toDelete } });

  // eslint-disable-next-line no-console
  console.log(
    JSON.stringify(
      {
        deleted: result.deletedCount ?? 0,
        uniqueKeys: seen.size,
      },
      null,
      2,
    ),
  );
} catch (err) {
  // eslint-disable-next-line no-console
  console.error("Dedupe failed:", err?.message ?? err);
  process.exitCode = 1;
} finally {
  await disconnectDb().catch(() => undefined);
}
