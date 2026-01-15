import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDb() {
  mongoose.set("strictQuery", true);
  mongoose.set("autoIndex", env.NODE_ENV !== "production");

  await mongoose.connect(env.MONGODB_URI);

  return mongoose.connection;
}

export async function disconnectDb() {
  await mongoose.disconnect();
}
