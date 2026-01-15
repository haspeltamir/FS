import { createServer } from "node:http";
import { connectDb, disconnectDb } from "../db.js";
import { requireEnv } from "../env.js";
import { createApp } from "../app.js";

const payload = [
  { date: "2025-01-05", customer: "JonyBGood", totalFees: 123.45 },
  { date: "2025-01-05", customer: "PaulMc", totalFees: 78.9 },
  { date: "2025-02-03", customer: "PaulMc", totalFees: 123.7 },
  { date: "2025-01-06", customer: "MsPresident", totalFees: 10.0 },
];

function listen(server) {
  return new Promise((resolve, reject) => {
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      if (!addr || typeof addr === "string") return reject(new Error("No address"));
      resolve(addr.port);
    });
  });
}

try {
  requireEnv();
  await connectDb();

  const app = createApp();
  const server = createServer(app);
  const port = await listen(server);

  const base = `http://127.0.0.1:${port}`;

  const postRes = await fetch(`${base}/customerDailyFees`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });

  const postJson = await postRes.json();

  const pivotRes = await fetch(`${base}/perCustomerFees`);
  const pivotJson = await pivotRes.json();

  // eslint-disable-next-line no-console
  console.log(
    JSON.stringify(
      {
        postStatus: postRes.status,
        post: postJson,
        pivotStatus: pivotRes.status,
        pivot: pivotJson,
      },
      null,
      2,
    ),
  );

  server.close();
} catch (err) {
  // eslint-disable-next-line no-console
  console.error("Smoke test failed:", err?.message ?? err);
  process.exitCode = 1;
} finally {
  await disconnectDb().catch(() => undefined);
}
