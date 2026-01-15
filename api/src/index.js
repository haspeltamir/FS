import { createApp } from "./app.js";
import { connectDb } from "./db.js";
import { env, requireEnv } from "./env.js";
import { CustomerDailyFee } from "./models/customerDailyFee.js";

try {
  requireEnv();
  await connectDb();

  try {
    await CustomerDailyFee.syncIndexes();
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn(
      "Index sync failed (likely duplicate date+customer rows). Run: npm run dedupe:fees",
    );
  }

  const app = createApp();

  app.listen(env.PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`FS API listening on http://localhost:${env.PORT}`);
  });
} catch (err) {
  // eslint-disable-next-line no-console
  console.error("Failed to start API:", err?.message ?? err);
  // eslint-disable-next-line no-console
  console.error(
    "If this is a Mongo connection issue, set MONGODB_URI in .env or start a local MongoDB instance.",
  );
  process.exit(1);
}
