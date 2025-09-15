// controllers/notesController.js
import Note from "../models/Note.js";

export const getAllNotes = async (req, res) => {
  try {
    const { fav } = req.query; // optional ?fav=true
    const filter = (fav === "true") ? { favorite: true } : {};
    const notes = await Note.find(filter).sort({ createdAt: -1 }).lean();
    res.json(notes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

export const createNote = async (req, res) => {
  try {
    // accept either clientId from frontend or create new
    const { clientId, word, meaning, examples, wordType, favorite } = req.body;
    const note = new Note({ clientId, word, meaning, examples, wordType, favorite });
    await note.save();
    res.status(201).json(note);
  } catch (err) {
    console.error(err);
    // duplicate clientId -> try to update instead of error
    if (err.code === 11000 && req.body.clientId) {
      const existing = await Note.findOneAndUpdate(
        { clientId: req.body.clientId },
        req.body,
        { new: true }
      );
      return res.status(200).json(existing);
    }
    res.status(400).json({ error: "Bad request", details: err.message });
  }
};

export const updateNote = async (req, res) => {
  try {
    const id = req.params.id;
    // allow updating by Mongo _id or by clientId via query param ?byClientId=true
    const query = req.query.byClientId === "true" ? { clientId: Number(id) } : { _id: id };
    const updated = await Note.findOneAndUpdate(query, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Bad request" });
  }
};

export const deleteNote = async (req, res) => {
  try {
    const id = req.params.id;
    const query = req.query.byClientId === "true" ? { clientId: Number(id) } : { _id: id };
    const removed = await Note.findOneAndDelete(query);
    if (!removed) return res.status(404).json({ error: "Not found" });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};
