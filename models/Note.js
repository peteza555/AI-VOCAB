// models/Note.js
import mongoose from "mongoose";

const noteSchema = new mongoose.Schema({
  // clientId จะเก็บ id ที่ frontend สร้างด้วย Date.now() เพื่อให้ mapping ง่ายโดยไม่ต้องแก้ frontend
  clientId: { type: Number, required: false, index: true, unique: true, sparse: true },
  word: { type: String, required: true },
  meaning: { type: String, required: true },
  examples: { type: [String], default: [] },
  wordType: { type: String, default: "noun" },
  favorite: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const Note = mongoose.model("Note", noteSchema);
export default Note;
