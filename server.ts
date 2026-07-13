import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini client
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not set");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// API Route for live connection check
app.get("/api/health", (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY;
  res.json({ status: "ok", apiConnected: hasKey });
});

// API Route to generate DSM-5 board questions using gemini-3.5-flash
app.post("/api/gemini/generate", async (req, res) => {
  try {
    const { focus } = req.body;
    const focusArea = focus || "any random DSM-5 disorder chapter";

    // Standard clinical demographic variation to keep questions unique and interesting
    const ages = [
      "a 6-year-old child",
      "a 17-year-old adolescent",
      "a 24-year-old graduate student",
      "a 42-year-old worker",
      "a 71-year-old retiree"
    ];
    const environments = [
      "an outpatient therapy group",
      "an emergency room intake",
      "a primary care office",
      "an inpatient psychiatric unit"
    ];
    const qualifiers = [
      "atypical behaviors",
      "sudden symptom increase",
      "complex stressors",
      "severe routine impairment"
    ];

    const rAge = ages[Math.floor(Math.random() * ages.length)];
    const rEnv = environments[Math.floor(Math.random() * environments.length)];
    const rQual = qualifiers[Math.floor(Math.random() * qualifiers.length)];

    const ai = getGeminiClient();

    let response = null;
    let success = false;
    let lastError: any = null;
    const modelsToTry = ["gemini-3.5-flash", "gemini-2.5-flash", "gemini-2.5-pro"];

    for (const modelName of modelsToTry) {
      try {
        console.log(`Attempting to generate case using model: ${modelName}...`);
        const result = await ai.models.generateContent({
          model: modelName,
          contents: `Generate a highly realistic multiple-choice clinical board exam vignette for the DSM-5 category: "${focusArea}".
The patient should be ${rAge} presenting in ${rEnv} with ${rQual}.
Provide four highly plausible differential diagnostic options (A, B, C, D) where only one is the gold-standard DSM-5 diagnosis.
Ensure the explanation contains high-yield criteria mapping for the DSM-5.`,
          config: {
            systemInstruction: "You are a professional psychiatric board examiner crafting high-yield clinical board vignette questions for medical residents preparing for their DSM-5 licensing reviews.",
            temperature: 0.85,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                category: { 
                  type: Type.STRING, 
                  description: "The specific DSM-5 chapter or disorder title." 
                },
                vignette: { 
                  type: Type.STRING, 
                  description: "The full, rich clinical vignette text including presentation, history, symptoms, and duration." 
                },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Exactly four plausible options. One must be fully correct, others should be strong distractors."
                },
                correctIndex: { 
                  type: Type.INTEGER, 
                  description: "The 0-indexed position of the correct answer in the options array (0 to 3)." 
                },
                explanation: { 
                  type: Type.STRING, 
                  description: "A detailed breakdown explaining why the correct option fits the criteria and why the other distractors are less appropriate." 
                }
              },
              required: ["category", "vignette", "options", "correctIndex", "explanation"]
            }
          }
        });

        if (result && result.text) {
          response = result;
          success = true;
          console.log(`Successfully generated case using model: ${modelName}`);
          break;
        }
      } catch (err: any) {
        console.warn(`Failed with model: ${modelName}. Error:`, err.message || err);
        lastError = err;
      }
    }

    if (!success || !response) {
      throw lastError || new Error("All fallback models failed to generate content.");
    }

    const textResult = response.text;
    if (!textResult) {
      throw new Error("No response content from Gemini API.");
    }

    const parsedData = JSON.parse(textResult.trim());
    res.json(parsedData);
  } catch (err: any) {
    console.error("Gemini Generation Error:", err.message || err);
    res.status(500).json({ error: err.message || "Failed to generate board question." });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
