import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// POST /api/generate-examples
router.post("/generate-examples", async (req, res) => {
  try {
    const { word } = req.body;
    if (!word) return res.status(400).json({ error: "Word is required" });

    // Prompt instructs the model to return structured JSON
    const prompt = `
Provide information about the English word "${word}" in the following JSON format:
{
  "wordType": "<part of speech (noun, verb, adjective, etc.)>",
  "meaning": "<short meaning in simple English>",
  "examples": ["<example sentence 1>", "<example sentence 2>", "<example sentence 3>"]
}
Only return valid JSON.
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.5,
    });

    const text = completion.choices[0].message.content;

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (err) {
      console.error("Failed to parse LLM response:", text);
      // fallback generic response
      parsed = {
        wordType: "noun",
        meaning: `Definition for "${word}" not found.`,
        examples: [
          `I always try to use the word "${word}" in my daily conversations.`,
          `Learning how to use "${word}" can improve your English skills.`,
          `"${word}" is an important term in academic writing.`,
        ],
      };
    }

    res.json(parsed);
  } catch (err) {
    console.error("OpenAI API error:", err);
    res.status(500).json({
      error: "Failed to generate examples. Check console for details.",
    });
  }
});

export default router;
