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

    // Robust board-style clinical variables for generating highly realistic, unique vignettes
    const genders = ["male", "female", "non-binary"];
    const ages = [
      "a 7-year-old", "a 10-year-old", "a 15-year-old", "a 17-year-old",
      "a 19-year-old college student", "a 24-year-old graduate student", "a 29-year-old software engineer",
      "a 34-year-old schoolteacher", "a 42-year-old military veteran", "a 47-year-old construction worker",
      "a 53-year-old corporate executive", "a 68-year-old retired pilot", "a 76-year-old grandmother", "an 83-year-old nursing home resident"
    ];
    const environments = [
      "the psychiatric consultation-liaison service", "a busy suburban emergency department",
      "an outpatient community mental health center", "a primary care family clinic",
      "a university counseling center", "an inpatient psychiatric unit", "a forensic assessment suite",
      "a geriatric memory care facility", "a private outpatient psychotherapy practice", "an adolescent intensive outpatient program"
    ];
    const somaticFindings = [
      "Vitals are: T 98.6°F, BP 120/80 mmHg, HR 72 bpm. Routine CBC, BMP, and TSH are within reference limits.",
      "Physical exam shows mild sinus tachycardia (HR 102 bpm) and diaphoresis, but other vital signs and routine labs are unremarkable.",
      "Blood pressure is 142/90 mmHg; comprehensive metabolic panel and thyroid-stimulating hormone levels are normal.",
      "Laboratory testing shows slightly elevated liver transaminases (AST/ALT), but general neurological exam is fully non-focal.",
      "Vitals show BP 118/76 mmHg, HR 68 bpm. Electrocardiogram (ECG) is normal. Urine toxicology panel is negative.",
      "Pupils are equal and reactive; muscle tone and reflexes are symmetric. Serum drug screen is negative.",
      "Vitals show BP 136/84 mmHg, HR 88 bpm. Neurological exam is unremarkable. Fasting glucose and lipid panels are ordered."
    ];
    const mseDetails = [
      "On mental status examination, speech is of normal rate and volume; affect is congruous but restricted; thought process is linear.",
      "Mental status exam reveals rapid, pressured speech and tangential thought organization; affect is expansive and labile.",
      "Mental status exam shows flat affect and poverty of speech; the patient makes poor eye contact and demonstrates psychomotor slowing.",
      "Mental status exam reveals anxious, hyper-alert behavior with frequent scanning of the room; thought content is preoccupied but non-delusional.",
      "Mental status exam demonstrates cooperative attitude, euthymic mood, and intact abstract reasoning, but with notable somatic preoccupation.",
      "On mental status exam, the patient is highly irritable, defensive, and demonstrates flight of ideas; level of insight is poor."
    ];
    const promptFoci = [
      {
        type: "diagnosis",
        instruction: "The question MUST ask for the most likely diagnosis. The options must be four different diagnostic entries (or specifiers) that represent high-yield differential diagnoses for this category."
      },
      {
        type: "next_step",
        instruction: "The question MUST ask for the 'most appropriate next step in management' or 'most appropriate diagnostic step' (e.g., initiating a specific medication, ordering further labs to rule out medical mimics, starting CBT or family therapy). The correct option must be the gold-standard, evidence-based next step."
      },
      {
        type: "treatment",
        instruction: "The question MUST ask for the 'most appropriate treatment choice' or 'first-line pharmacotherapy' (e.g., SSRIs, lithium, atypical antipsychotics, or specific psychotherapies like DBT or exposure response prevention). The incorrect options should represent secondary, contraindicated, or look-alike therapies."
      },
      {
        type: "distinction",
        instruction: "The question MUST focus on identifying the key criterion, timeline, or symptom that distinguishes this diagnosis from another close clinical mimic in the DSM-5. The options should represent these distinguishing features."
      }
    ];

    const rAge = ages[Math.floor(Math.random() * ages.length)];
    const rGender = genders[Math.floor(Math.random() * genders.length)];
    const rEnv = environments[Math.floor(Math.random() * environments.length)];
    const rSomatic = somaticFindings[Math.floor(Math.random() * somaticFindings.length)];
    const rMse = mseDetails[Math.floor(Math.random() * mseDetails.length)];
    const rFocus = promptFoci[Math.floor(Math.random() * promptFoci.length)];
    const uniqueSeed = Math.random().toString(36).substring(2, 9) + Date.now();

    // Setup Engine Persona Instruction
    let systemPersona = "";
    if (selectedEngine === "gpt") {
      systemPersona = "You are a simulated GPT-4o expert AI persona. You craft highly structured, rigorous, clear, and extremely accurate clinical scenarios with an emphasis on strict DSM-5-TR diagnostic codes, precise timelines, physical findings, and classic textbook presentations.";
    } else if (selectedEngine === "claude") {
      systemPersona = "You are a simulated Claude 3.5 Sonnet expert AI persona. You generate incredibly rich, deep, nuanced, and detailed clinical vignettes with detailed social histories, delicate patient presentations, lab works, and multi-layered, thoughtful explanations exploring diagnostic nuances.";
    } else if (selectedEngine === "llama") {
      systemPersona = "You are a simulated Llama 3.1 expert AI persona. Your style is highly analytical, concise, direct, and structured. You map diagnostic findings using clean, logical, bulleted or highly structured explanations, sifting through differentials with straightforward criteria mapping and physical/lab findings.";
    } else {
      systemPersona = "You are a professional psychiatric board examiner crafting high-yield, complex clinical board vignette questions (e.g., USMLE Step 2/3 or ABPN boards) for medical residents preparing for their licensing reviews.";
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
        const promptText = `Generate a unique, highly realistic, premium psychiatric board exam question (e.g., USMLE Step 2/3 or ABPN style) for the DSM-5 category: "${focusArea}".
The question must use this specific, randomized clinical scenario and patient parameters to ensure absolute uniqueness:
- Patient: ${rAge} ${rGender}
- Encounter Setting: ${rEnv}
- Physical & Somatic / Laboratory findings: ${rSomatic}
- Mental Status Examination (MSE) highlights: ${rMse}
- Session Unique Token: ${uniqueSeed}

${difficultyInstruction}

Board Exam Question Focus Instruction:
${rFocus.instruction}

The clinical vignette text MUST read like a real, professionally written clinical case from a board review manual. It must contain the selected patient demographics, physical/somatic/lab details, and MSE findings, while carefully incorporating precise diagnostic timelines and criteria for "${focusArea}".

Provide exactly four (4) highly plausible multiple-choice options. The distractors must represent realistic psychiatric conditions, medical look-alikes, or specific specifiers that a clinician would actually need to carefully differentiate.
The explanation MUST be highly comprehensive, high-yield, and detailed, mapping out:
1. Why the correct option is the gold standard (citing exact DSM-5-TR timeline or criteria requirements).
2. Why each of the three distractors is incorrect (criteria-by-criteria, showing why they are ruled out).`;

        const result = await ai.models.generateContent({
          model: modelName,
          contents: promptText,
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
