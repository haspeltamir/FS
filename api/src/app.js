import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./env.js";
import { healthRouter } from "./routes/health.js";
import { notesRouter } from "./routes/notes.js";
import { customerDailyFeesRouter } from "./routes/customerDailyFees.js";
import { perCustomerFeesRouter } from "./routes/perCustomerFees.js";

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginEmbedderPolicy: false,
    }),
  );

  if (env.CORS_ORIGINS) {
    app.use(cors({ origin: env.CORS_ORIGINS.split(",").map((s) => s.trim()) }));
  } else {
    app.use(cors());
  }

  app.use(express.json());

  app.get("/", (_req, res) => res.send("FS API running"));

  // Required spec endpoints at root (no /api prefix).
  app.use(customerDailyFeesRouter);
  app.use(perCustomerFeesRouter);

  // Also mount under /api to match your frontend default baseURL.
  app.use("/api", healthRouter);
  app.use("/api", notesRouter);
  app.use("/api", customerDailyFeesRouter);
  app.use("/api", perCustomerFeesRouter);

  // 404
  app.all("/{*all}", (_req, res) => res.status(404).json({ error: "Not Found" }));

  // error handler
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    const status = typeof err?.status === "number" ? err.status : 500;
    res.status(status).json({
      error: err?.message ?? "Internal Server Error",
    });
  });

  return app;
}
