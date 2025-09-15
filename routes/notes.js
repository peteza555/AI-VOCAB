// routes/notes.js
import express from "express";
import { getAllNotes, createNote, updateNote, deleteNote } from "../controllers/notesController.js";

const router = express.Router();

// GET /api/notes         -> optional query ?fav=true
// POST /api/notes        -> body { clientId, word, meaning, examples, wordType, favorite }
// PUT /api/notes/:id     -> update by _id OR by clientId if ?byClientId=true
// DELETE /api/notes/:id  -> delete by _id OR by clientId if ?byClientId=true

router.get("/", getAllNotes);
router.post("/", createNote);
router.put("/:id", updateNote);
router.delete("/:id", deleteNote);

export default router;
