import { connectDb, disconnectDb } from "../db.js";
import { env, requireEnv } from "../env.js";
import { Note } from "../models/note.js";

function makeSampleNotes() {
  const now = new Date();
  return [
    {
      title: "Welcome",
      body: "This is your first note (seeded).",
      createdAt: now,
      updatedAt: now,
    },
    {
      title: "API",
      body: "Try POST /api/notes to create more notes.",
      createdAt: now,
      updatedAt: now,
    },
    {
      title: "MongoDB",
      body: `Database: ${env.MONGODB_URI}`,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

try {
  requireEnv();
  await connectDb();

  const existing = await Note.countDocuments();
  if (existing > 0) {
    // eslint-disable-next-line no-console
    console.log(`Notes collection already has ${existing} docs; skipping seed.`);
    process.exit(0);
  }

  const inserted = await Note.insertMany(makeSampleNotes());
  // eslint-disable-next-line no-console
  console.log(`Seeded ${inserted.length} notes.`);
} catch (err) {
  // eslint-disable-next-line no-console
  console.error("Seed failed:", err?.message ?? err);
  process.exitCode = 1;
} finally {
  await disconnectDb().catch(() => undefined);
}
