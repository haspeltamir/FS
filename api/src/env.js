import dotenv from "dotenv";

dotenv.config();

const mongoFromEnv = (process.env.MONGODB_URI ?? "").trim();
const nodeEnv = (process.env.NODE_ENV ?? "development").trim();
const isProduction = nodeEnv === "production";

export const env = {
  NODE_ENV: nodeEnv || "development",
  PORT: Number.parseInt(process.env.PORT ?? "3000", 10),
  MONGODB_URI: mongoFromEnv || (isProduction ? "" : "mongodb://127.0.0.1:27017/fs_api"),
  CORS_ORIGINS: process.env.CORS_ORIGINS ?? "",
};

export function requireEnv() {
  if (!mongoFromEnv && env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.warn(
      "MONGODB_URI not set; defaulting to local Mongo at mongodb://127.0.0.1:27017/fs_api",
    );
  }

  if (!env.MONGODB_URI) throw new Error("Missing MONGODB_URI in environment (.env)");
}
