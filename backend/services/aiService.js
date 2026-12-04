const { GoogleGenAI } = require("@google/genai");

const wait = (ms) => {
    return new Promise((resolve) => setTimeout(resolve, ms));
};

async function generateFarmPlan(farm) {
    try {
        const apiKey = (process.env.GEMINI_API_KEY || "").trim();

        if (!apiKey) {
            throw new Error("Gemini API key is missing.");
        }

        const ai = new GoogleGenAI({
            apiKey: apiKey
        });

        const prompt = `
You are FarmSaathi, a bilingual agricultural assistant
helping small farmers in Karnataka, India.

FARM DETAILS:

Location: ${farm.location}
Crop: ${farm.cropName}
Land Size: ${farm.landSize} acres
Soil Type: ${farm.soilType}
Irrigation: ${farm.irrigation}
Sowing Date: ${farm.sowingDate || "Not provided"}

IMPORTANT:
Generate every recommendation in BOTH English and Kannada.

Use this exact JSON structure:

{
  "cropOverview": {
    "english": "",
    "kannada": ""
  },
  "soilRecommendations": [
    {
      "english": "",
      "kannada": ""
    }
  ],
  "irrigationPlan": [
    {
      "english": "",
      "kannada": ""
    }
  ],
  "fertilizerGuidance": [
    {
      "english": "",
      "kannada": ""
    }
  ],
  "weeklyActivities": [
    {
      "english": "",
      "kannada": ""
    }
  ],
  "potentialRisks": [
    {
      "english": "",
      "kannada": ""
    }
  ],
  "harvestGuidance": [
    {
      "english": "",
      "kannada": ""
    }
  ],
  "explanation": {
    "english": "",
    "kannada": ""
  }
}

RULES:

1. English must be simple and understandable.
2. Kannada must use natural Kannada script.
3. Both languages must communicate the same meaning.
4. Adapt irrigation recommendations to the selected irrigation method.
5. Do not invent live weather or market prices.
6. Avoid unsupported fertilizer quantities and pesticide dosages.
7. Mention when agricultural expert verification is necessary.
8. Return valid JSON only.
`;

        let response;

        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                console.log("Gemini attempt:", attempt);

                response = await ai.models.generateContent({
                    model: "gemini-3.5-flash-lite",
                    contents: prompt,
                    config: {
                        responseMimeType: "application/json"
                    }
                });

                break;

            } catch (error) {
                const status = error.status || 0;

                if (
                    (status === 503 || status === 429) &&
                    attempt < 3
                ) {
                    console.log("Gemini busy. Retrying...");
                    await wait(attempt * 3000);
                } else {
                    throw error;
                }
            }
        }

        if (!response || !response.text) {
            throw new Error("Gemini returned an empty response.");
        }

        const plan = JSON.parse(response.text);

        console.log("Bilingual farming plan generated successfully!");

        return plan;

    } catch (error) {
        console.error("FarmSaathi AI Error:", error.message);
        throw error;
    }
}

module.exports = {
    generateFarmPlan
};