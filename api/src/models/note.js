import mongoose from "mongoose";

const NoteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true },
  },
  { timestamps: true },
);

export const Note = mongoose.models.Note ?? mongoose.model("Note", NoteSchema);
