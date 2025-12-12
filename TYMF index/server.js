/*
Simple Node server for eduTYMF evaluation.
Install: npm install express openai cors dotenv multer
Start: node server.js
*/
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";
import multer from "multer";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json({ limit: "6mb" }));

if (!process.env.OPENAI_API_KEY) {
  console.error("OPENAI_API_KEY missing in .env");
  process.exit(1);
}

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 6 * 1024 * 1024 } });

app.post("/evaluate", upload.single("file"), async (req, res) => {
  try {
    let { title = "", description = "", extractedText = "", owner = "", ownerName = "" } = req.body;
    if (req.file) {
      extractedText += `\n[Attached file: ${req.file.originalname} size=${req.file.size}]`;
      const name = req.file.originalname.toLowerCase();
      if (name.endsWith(".txt") || name.endsWith(".md") || name.endsWith(".csv") || name.endsWith(".json")) {
        extractedText += "\n[content excerpt]\n" + req.file.buffer.toString("utf8").slice(0, 20000);
      }
    }

    const systemPrompt = `You are an expert educational assessor. Output ONLY valid JSON with keys: summary, strengths (array), weaknesses (array), score (number 0-100), skill_profile (object with research, technical, creativity, presentation, collaboration, sustainability numbers 0-100), actionable_steps (array of 6 strings), resources (array of objects with title and url). No extra commentary.`;
    const userPrompt = `
Project Title:
${title}

Project Description:
${description}

Additional text:
${extractedText}

Student: ${ownerName} <${owner}>
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "system", content: systemPrompt }, { role: "user", content: userPrompt }],
      temperature: 0.1,
      max_tokens: 1200
    });

    const text = completion.choices?.[0]?.message?.content || completion.choices?.[0]?.text || "";
    try {
      const parsed = JSON.parse(text);
      return res.json({ success: true, evaluation: parsed });
    } catch (err) {
      const first = text.indexOf("{");
      const last = text.lastIndexOf("}");
      if (first >= 0 && last > first) {
        const sub = text.slice(first, last+1);
        return res.json({ success: true, evaluation: JSON.parse(sub) });
      }
      return res.json({ success: true, fallback: true, raw: text });
    }
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, error: e.message });
  }
});

const port = process.env.PORT || 5173;
app.listen(port, () => console.log("Server listening on", port));
