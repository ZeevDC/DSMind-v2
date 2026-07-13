var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_dotenv = __toESM(require("dotenv"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
import_dotenv.default.config();
var app = (0, import_express.default)();
var PORT = 3e3;
app.use(import_express.default.json());
var aiClient = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not set");
    }
    aiClient = new import_genai.GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return aiClient;
}
app.get("/api/health", (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY;
  res.json({ status: "ok", apiConnected: hasKey });
});
app.post("/api/gemini/generate", async (req, res) => {
  try {
    const { focus, engine, difficulty } = req.body;
    const focusArea = focus || "any random DSM-5 disorder chapter";
    const selectedEngine = engine || "gemini";
    const selectedDifficulty = difficulty || "medium";
    const userApiKey = req.headers["x-gemini-key"];
    let ai;
    if (userApiKey && userApiKey.trim() !== "") {
      ai = new import_genai.GoogleGenAI({
        apiKey: userApiKey.trim(),
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });
    } else {
      ai = getGeminiClient();
    }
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
    let lastError = null;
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
              type: import_genai.Type.OBJECT,
              properties: {
                category: {
                  type: import_genai.Type.STRING,
                  description: "The specific DSM-5 chapter or disorder title."
                },
                vignette: {
                  type: import_genai.Type.STRING,
                  description: "The full, rich clinical vignette text including presentation, history, symptoms, and duration."
                },
                options: {
                  type: import_genai.Type.ARRAY,
                  items: { type: import_genai.Type.STRING },
                  description: "Exactly four plausible options. One must be fully correct, others should be strong distractors."
                },
                correctIndex: {
                  type: import_genai.Type.INTEGER,
                  description: "The 0-indexed position of the correct answer in the options array (0 to 3)."
                },
                explanation: {
                  type: import_genai.Type.STRING,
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
      } catch (err) {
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
  } catch (err) {
    console.error("Gemini Generation Error:", err.message || err);
    res.status(500).json({ error: err.message || "Failed to generate board question." });
  }
});
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
