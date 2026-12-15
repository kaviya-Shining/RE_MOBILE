import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

const evaluationSchema = {
  type: "object",
  properties: {
    conditionGrade: {
      type: "string",
      description:
        'Preliminary estimated condition: exactly one of "Excellent", "Good", "Fair", or "Poor"',
    },
    conditionScore: {
      type: "integer",
      description: "Condition score from 0 to 100 based on visible physical integrity.",
    },
    detectedDamages: {
      type: "array",
      items: {
        type: "object",
        properties: {
          category: {
            type: "string",
            description:
              'Damage category: one of "Cracked screen", "Broken display", "Visible scratches", "Damaged body", "Missing components", or "Physical deformation"',
          },
          detected: {
            type: "boolean",
            description: "Whether this physical damage category is visibly detected in the image.",
          },
          severity: {
            type: "string",
            description: 'Severity level: "None", "Minor", "Moderate", or "Severe"',
          },
          description: {
            type: "string",
            description: "Concise observation of the visible condition or damage in that category.",
          },
        },
        required: ["category", "detected", "severity", "description"],
      },
    },
    recommendedAction: {
      type: "string",
      description:
        'Primary disposition recommendation: "Direct Resale / Refurbish", "Minor Repair & Refurbish", "Component Recovery", or "Responsible Material Recycling"',
    },
    repairRecommendations: {
      type: "array",
      items: { type: "string" },
      description: "Specific technical inspection or repair steps recommended for physical inspection.",
    },
    estimatedRewardPoints: {
      type: "integer",
      description: "Preliminary estimated customer reward points (typically between 150 and 1200).",
    },
    estimatedCarbonSavedKg: {
      type: "number",
      description: "Estimated kg CO2e saved by refurbishing or recovering materials (typically 18 to 68).",
    },
    inspectorSummary: {
      type: "string",
      description: "A concise 2-sentence preliminary visual evaluation summary.",
    },
  },
  required: [
    "conditionGrade",
    "conditionScore",
    "detectedDamages",
    "recommendedAction",
    "repairRecommendations",
    "estimatedRewardPoints",
    "estimatedCarbonSavedKg",
    "inspectorSummary",
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "remobile-api" });
  });

  app.post("/api/evaluate-device", async (req, res) => {
    try {
      const { imageBase64, mimeType, deviceModel, customerNotes } = req.body ?? {};

      if (!imageBase64 || typeof imageBase64 !== "string") {
        res.status(400).json({ error: "A valid phone image is required for AI evaluation." });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: "GEMINI_API_KEY is not configured in environment secrets.",
        });
        return;
      }

      const cleanBase64 = imageBase64.includes(",")
        ? imageBase64.split(",")[1]
        : imageBase64;
      const safeMime =
        typeof mimeType === "string" && mimeType.startsWith("image/")
          ? mimeType
          : "image/jpeg";

      const contextText = [
        "Inspect this submitted mobile phone photograph for visible physical damage across all 6 categories: Cracked screen, Broken display, Visible scratches, Damaged body, Missing components, and Physical deformation.",
        deviceModel ? `Reported device model: ${deviceModel}.` : "",
        customerNotes ? `Customer notes: ${customerNotes}.` : "",
        "Classify the preliminary estimated condition as Excellent, Good, Fair, or Poor. Note that image-based evaluation is preliminary and final condition must be confirmed via physical inspection.",
      ]
        .filter(Boolean)
        .join(" ");

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction:
          "You are a senior mobile hardware diagnostics and circular refurbishment engineer at ReMobile. Analyze smartphone photographs objectively, identify visible defects accurately without exaggerating or inventing unseen damage, and recommend practical inspection, repair, or material recovery paths.",
        input: [
          {
            type: "image",
            mime_type: safeMime,
            data: cleanBase64,
          },
          {
            type: "text",
            text: contextText,
          },
        ],
        generation_config: {
          thinking_level: "low",
        },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: evaluationSchema,
        },
        store: false,
      });

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        res.status(502).json({
          error: "The AI evaluation model did not return a structured result.",
        });
        return;
      }

      const parsed = JSON.parse(rawOutput);
      res.json({ evaluation: parsed });
    } catch (error: unknown) {
      const errObj = error as { message?: string; status?: number };
      const message =
        errObj?.message || "Failed to evaluate device image with Gemini.";
      const status = typeof errObj?.status === "number" ? errObj.status : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: message,
      });
    }
  });

  // Serve sample generated images or static files in dev and production
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*path}", (_req, res) => {
      const indexHtml = path.join(distPath, "index.html");
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send("Build artifacts not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ReMobile server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
