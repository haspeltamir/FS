import { Router } from "express";
import { Note } from "../models/note.js";

export const notesRouter = Router();

notesRouter.get("/notes", async (_req, res, next) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 }).limit(50).lean();
    res.json({ items: notes });
  } catch (err) {
    next(err);
  }
});

notesRouter.post("/notes", async (req, res, next) => {
  try {
    const { title, body } = req.body ?? {};
    const created = await Note.create({ title, body });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});
