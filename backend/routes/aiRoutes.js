const express = require("express");
const { GoogleGenAI } = require("@google/genai");

const router = express.Router();

// Initialize Gemini
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

// Retry Gemini when the service is temporarily unavailable
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function generateWithRetry(contents) {
  let lastError;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents
      });
    } catch (error) {
      lastError = error;

      const temporaryError =
        error.status === 503 ||
        error.status === 429 ||
        error.status === 500 ||
        error.status === 502 ||
        error.status === 504;

      if (!temporaryError || attempt === 3) {
        throw error;
      }

      console.log(`Gemini retry attempt ${attempt}...`);
      await wait(attempt * 2000);
    }
  }

  throw lastError;
}

// ======================================
// AI FARMING CHATBOT
// ======================================

router.post("/chat", async (req, res) => {
  try {
    const { message, language, history } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter your farming question."
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "Gemini API key is not configured."
      });
    }

    const selectedLanguage =
      language === "kn" ? "Kannada" : "English";

    const conversationHistory = Array.isArray(history)
      ? history.slice(-10).map(item => ({
          role: item.role === "assistant" ? "model" : "user",
          parts: [{ text: String(item.text || "") }]
        }))
      : [];

    const prompt = `
You are FarmSaathi AI, a helpful agricultural assistant for small farmers in Karnataka, India.

Your responsibilities:
1. Answer questions about crops, soil, seeds, fertilizers and irrigation.
2. Explain pest and disease management.
3. Give seasonal farming suggestions.
4. Help farmers understand agricultural practices.
5. Use simple language.
6. Do not invent exact market prices, government schemes or weather forecasts.
7. Mention when information should be verified with local agricultural experts.

Respond completely in ${selectedLanguage}.

Farmer's question:
${message}
`;

    const response = await generateWithRetry([
      ...conversationHistory,
      {
        role: "user",
        parts: [{ text: prompt }]
      }
    ]);

    const answer = response.text;

    if (!answer) {
      throw new Error("Gemini returned an empty response.");
    }

    return res.status(200).json({
      success: true,
      answer
    });

  } catch (error) {
    console.error("FarmSaathi Chat Error:", error);

    return res.status(error.status === 503 ? 503 : 500).json({
      success: false,
      message: "Unable to generate an AI response. Please try again."
    });
  }
});


// ======================================
// AI CROP DISEASE DETECTION
// ======================================

router.post("/detect-disease", async (req, res) => {
  try {
    const { image, mimeType, language } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "Gemini API key is not configured."
      });
    }

    if (!image || !mimeType) {
      return res.status(400).json({
        success: false,
        message: "Please upload a crop leaf image."
      });
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(mimeType)) {
      return res.status(400).json({
        success: false,
        message: "Only JPG, PNG and WEBP images are supported."
      });
    }

    // Support both plain Base64 and data URL formats
    const imageData = image.replace(
      /^data:image\/[a-zA-Z0-9.+-]+;base64,/,
      ""
    );

    if (imageData.length > 7 * 1024 * 1024) {
      return res.status(413).json({
        success: false,
        message: "Image is too large. Please upload a smaller image."
      });
    }

    const selectedLanguage =
      language === "kn" ? "Kannada" : "English";

    const prompt = `
You are FarmSaathi AI, an agricultural crop disease detection assistant.

Analyze the uploaded crop leaf image carefully.

Respond completely in ${selectedLanguage}.

Provide the following information:

1. Crop Name:
2. Disease Name:
3. Disease Status: Healthy / Diseased / Uncertain
4. Visible Symptoms:
5. Possible Causes:
6. Recommended Treatment:
7. Prevention Methods:

Important instructions:
- Identify the crop and disease only when there is sufficient visual evidence.
- If the image is unclear, explain that the diagnosis is uncertain.
- Do not invent a disease name.
- Suggest practical farming methods suitable for farmers in Karnataka, India.
- Do not recommend exact pesticide dosages without reliable product-specific information.
- Advise farmers to confirm serious cases with a local agriculture officer.
- Use simple language.
`;

    const response = await generateWithRetry([
      {
        role: "user",
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: mimeType,
              data: imageData
            }
          }
        ]
      }
    ]);

    const result = response.text;

    if (!result) {
      throw new Error("Gemini returned an empty disease analysis.");
    }

    console.log("Crop disease analysis completed.");

    return res.status(200).json({
      success: true,
      result,
      answer: result
    });

  } catch (error) {
    console.error("FarmSaathi Disease Detection Error:", error);

    return res.status(
      error.status === 503 ? 503 : 500
    ).json({
      success: false,
      message:
        error.status === 503
          ? "AI service is temporarily busy. Please try again in a few minutes."
          : "Unable to analyze the image. Please try again."
    });
  }
});

module.exports = router;