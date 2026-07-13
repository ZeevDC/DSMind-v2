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
    const { focus, engine, difficulty } = req.body;
    const focusArea = focus || "any random DSM-5 disorder chapter";
    const selectedEngine = engine || "gemini";
    const selectedDifficulty = difficulty || "medium";

    const userApiKey = req.headers["x-gemini-key"] as string;
    let ai: GoogleGenAI;
    if (userApiKey && userApiKey.trim() !== "") {
      ai = new GoogleGenAI({
        apiKey: userApiKey.trim(),
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    } else {
      ai = getGeminiClient();
    }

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

    // Setup Engine Persona Instruction
    let systemPersona = "";
    if (selectedEngine === "gpt") {
      systemPersona = "You are a simulated GPT-4o expert AI persona. You craft highly structured, rigorous, clear, and extremely accurate clinical scenarios with an emphasis on strict DSM-5-TR diagnostic codes, precise timelines, and classic textbook presentations.";
    } else if (selectedEngine === "claude") {
      systemPersona = "You are a simulated Claude 3.5 Sonnet expert AI persona. You generate incredibly rich, deep, nuanced, and detailed clinical vignettes with detailed social histories, delicate patient presentations, and multi-layered, thoughtful explanations exploring diagnostic nuances.";
    } else if (selectedEngine === "llama") {
      systemPersona = "You are a simulated Llama 3.1 expert AI persona. Your style is highly analytical, concise, direct, and structured. You map diagnostic findings using clean, logical, bulleted or highly structured explanations, sifting through differentials with straightforward criteria mapping.";
    } else {
      systemPersona = "You are a professional psychiatric board examiner crafting high-yield clinical board vignette questions for medical residents preparing for their DSM-5 licensing reviews.";
    }

    // Setup Difficulty Prompt Instructions
    let difficultyInstruction = "";
    if (selectedDifficulty === "easy") {
      difficultyInstruction = `Ensure the clinical vignette is straightforward, matching clear and basic diagnostic criteria for the target disorder. The 4 options should be distinct, clear diagnoses from different chapters, making identification easy and focused solely on core DSM-5 diagnostic criteria.`;
    } else if (selectedDifficulty === "medium") {
      difficultyInstruction = `Ensure the clinical vignette includes realistic specifiers (such as severity level, mild/moderate/severe, or specifiers like 'with rapid cycling', 'with atypical features', 'with seasonal pattern'). The 4 options must include similar disorders or different specifiers of the same diagnosis to challenge the user's precision.`;
    } else if (selectedDifficulty === "hard") {
      const roll = Math.random() < 0.25;
      if (roll) {
        difficultyInstruction = `Create a highly complex diagnostic scenario where the patient subtly does NOT meet full DSM-5 criteria (for example, the symptoms are 1 day too short, or lack exactly one required core symptom). The 4 options MUST include 'No DSM-5 Diagnosis / Criteria Not Fully Met' or 'Does not meet full criteria / No diagnosis', and this MUST be the correctIndex (the correct answer). The explanation should clearly map out exactly why the criteria was not met.`;
      } else {
        difficultyInstruction = `Create a complex, multi-layered clinical presentation with co-morbidities or overlapping symptoms, requiring a highly challenging differential diagnosis. The 4 options should represent subtle differential choices, with options that are easily confused, requiring deep mastery of diagnostic hierarchies.`;
      }
    } else {
      // "random" difficulty
      const diffs = ["easy", "medium", "hard"];
      const chosenDiff = diffs[Math.floor(Math.random() * diffs.length)];
      if (chosenDiff === "easy") {
        difficultyInstruction = `Ensure the clinical vignette is straightforward, matching clear and basic diagnostic criteria for the target disorder. The 4 options should be distinct, clear diagnoses from different chapters, making identification easy and focused solely on core DSM-5 diagnostic criteria.`;
      } else if (chosenDiff === "medium") {
        difficultyInstruction = `Ensure the clinical vignette includes realistic specifiers (such as severity level, mild/moderate/severe, or specifiers like 'with rapid cycling', 'with atypical features', 'with seasonal pattern'). The 4 options must include similar disorders or different specifiers of the same diagnosis to challenge the user's precision.`;
      } else {
        const roll = Math.random() < 0.25;
        if (roll) {
          difficultyInstruction = `Create a highly complex diagnostic scenario where the patient subtly does NOT meet full DSM-5 criteria (for example, the symptoms are 1 day too short, or lack exactly one required core symptom). The 4 options MUST include 'No DSM-5 Diagnosis / Criteria Not Fully Met' or 'Does not meet full criteria / No diagnosis', and this MUST be the correctIndex (the correct answer). The explanation should clearly map out exactly why the criteria was not met.`;
        } else {
          difficultyInstruction = `Create a complex, multi-layered clinical presentation with co-morbidities or overlapping symptoms, requiring a highly challenging differential diagnosis. The 4 options should represent subtle differential choices, with options that are easily confused, requiring deep mastery of diagnostic hierarchies.`;
        }
      }
    }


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
${difficultyInstruction}
Ensure the explanation contains high-yield criteria mapping for the DSM-5 according to the style requested.`,
          config: {
            systemInstruction: systemPersona,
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
