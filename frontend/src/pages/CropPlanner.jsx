import React, { useState } from "react";
import axios from "axios";

import { useLanguage } from "../context/LanguageContext";

import {
  Sprout,
  MapPin,
  Calendar,
  Loader2,
  Leaf,
  Droplets,
  AlertTriangle,
  FlaskConical,
  CalendarDays
} from "lucide-react";
import API_URL from "../api";
// ======================================
// BILINGUAL TEXT HELPER
// ======================================

const getBilingualText = (item, language) => {
  if (typeof item === "string") {
    return item;
  }

  if (!item) {
    return "";
  }

  if (language === "kn") {
    return item.kannada || item.english || "";
  }

  return item.english || item.kannada || "";
};

// ======================================
// RECOMMENDATION COMPONENT
// ======================================

function RecommendationSection({
  title,
  items,
  icon: Icon,
  language
}) {
  const isKannada = language === "kn";

  return (
    <div className="mb-6 rounded-xl border border-gray-100 bg-white p-5">

      <div className="mb-4 flex items-center gap-3">

        <div className="rounded-lg bg-green-100 p-2 text-green-700">
          <Icon size={22} />
        </div>

        <h3 className="text-lg font-bold text-green-900">
          {title}
        </h3>

      </div>

      <div className="space-y-4">

        {Array.isArray(items) && items.length > 0 ? (

          items.map((item, index) => (

            <div
              key={index}
              className="border-b border-gray-100 pb-3"
            >

              <p className="text-sm leading-7 text-gray-700">
                {getBilingualText(item, language)}
              </p>

            </div>

          ))

        ) : (

          <p className="text-sm text-gray-500">
            {isKannada
              ? "ಯಾವುದೇ ಸಲಹೆಗಳು ಲಭ್ಯವಿಲ್ಲ."
              : "No recommendations available."}
          </p>

        )}

      </div>

    </div>
  );
}

// ======================================
// MAIN CROP PLANNER COMPONENT
// ======================================

function CropPlanner() {

  const { language } = useLanguage();

  const isKannada = language === "kn";

  const [form, setForm] = useState({
    location: "",
    cropName: "",
    landSize: "",
    soilType: "",
    irrigation: "",
    sowingDate: ""
  });

  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  // ======================================
  // TRANSLATION TEXT
  // ======================================

  const text = {

    heading: isKannada
      ? "AI ಬೆಳೆ ಯೋಜಕ"
      : "AI Crop Planner",

    subtitle: isKannada
      ? "ನಿಮ್ಮ ಬುದ್ಧಿವಂತ ಕೃಷಿ ಯೋಜನಾ ಸಹಾಯಕ."
      : "Your intelligent farming planning assistant.",

    formHeading: isKannada
      ? "ನಿಮ್ಮ ಕೃಷಿ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ"
      : "Enter Your Farm Details",

    formDescription: isKannada
      ? "ನಿಮ್ಮ ಕೃಷಿ ಯೋಜನೆಯನ್ನು ರಚಿಸಲು ಸರಿಯಾದ ಮಾಹಿತಿಯನ್ನು ನೀಡಿ."
      : "Provide accurate information to generate your farming plan.",

    location: isKannada
      ? "ಕೃಷಿ ಸ್ಥಳ"
      : "Farm Location",

    cropName: isKannada
      ? "ಬೆಳೆಯ ಹೆಸರು"
      : "Crop Name",

    landSize: isKannada
      ? "ಜಮೀನಿನ ವಿಸ್ತೀರ್ಣ (ಎಕರೆ)"
      : "Land Size (Acres)",

    soilType: isKannada
      ? "ಮಣ್ಣಿನ ವಿಧ"
      : "Soil Type",

    irrigation: isKannada
      ? "ನೀರಾವರಿ ವಿಧಾನ"
      : "Irrigation Method",

    sowingDate: isKannada
      ? "ಬಿತ್ತನೆ ದಿನಾಂಕ"
      : "Sowing Date",

    selectSoil: isKannada
      ? "ಮಣ್ಣಿನ ವಿಧವನ್ನು ಆಯ್ಕೆಮಾಡಿ"
      : "Select Soil Type",

    selectIrrigation: isKannada
      ? "ನೀರಾವರಿ ವಿಧಾನವನ್ನು ಆಯ್ಕೆಮಾಡಿ"
      : "Select Irrigation Method",

    generate: isKannada
      ? "AI ಕೃಷಿ ಯೋಜನೆಯನ್ನು ರಚಿಸಿ"
      : "Generate AI Farming Plan",

    generating: isKannada
      ? "ನಿಮ್ಮ ಕೃಷಿ ಯೋಜನೆಯನ್ನು ರಚಿಸಲಾಗುತ್ತಿದೆ..."
      : "Generating Your Farming Plan...",

    unable: isKannada
      ? "ಕೃಷಿ ಯೋಜನೆಯನ್ನು ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ"
      : "Unable to generate farming plan",

    yourPlan: isKannada
      ? "ನಿಮ್ಮ AI ಕೃಷಿ ಯೋಜನೆ"
      : "Your AI Farming Plan",

    generated: isKannada
      ? "FarmSaathi AI ಮೂಲಕ ರಚಿಸಲಾಗಿದೆ"
      : "Generated using FarmSaathi AI",

    cropOverview: isKannada
      ? "ಬೆಳೆ ಪರಿಚಯ"
      : "Crop Overview",

    soilRecommendations: isKannada
      ? "ಮಣ್ಣಿನ ಸಲಹೆಗಳು"
      : "Soil Recommendations",

    irrigationPlan: isKannada
      ? "ನೀರಾವರಿ ಯೋಜನೆ"
      : "Irrigation Plan",

    fertilizer: isKannada
      ? "ಗೊಬ್ಬರ ನಿರ್ವಹಣೆ"
      : "Fertilizer Guidance",

    weeklyActivities: isKannada
      ? "ವಾರದ ಚಟುವಟಿಕೆಗಳು"
      : "Weekly Activities",

    risks: isKannada
      ? "ಸಂಭವನೀಯ ಅಪಾಯಗಳು"
      : "Potential Risks",

    harvest: isKannada
      ? "ಕೊಯ್ಲು ಮಾರ್ಗದರ್ಶನ"
      : "Harvest Guidance",

    explanation: isKannada
      ? "ವಿವರಣೆ"
      : "Explanation",

    disclaimer: isKannada
      ? "AI ಮೂಲಕ ರಚಿಸಲಾದ ಶಿಫಾರಸುಗಳು ಸಾಮಾನ್ಯ ಮಾರ್ಗದರ್ಶನವನ್ನು ಮಾತ್ರ ಒದಗಿಸುತ್ತವೆ. ಮಣ್ಣಿನ ಪರಿಸ್ಥಿತಿ, ಬೆಳೆ ತಳಿಗಳು ಮತ್ತು ಕೃಷಿ ಪದ್ಧತಿಗಳನ್ನು ಅರ್ಹ ಕೃಷಿ ತಜ್ಞರೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ."
      : "AI-generated recommendations are general guidance. Verify soil conditions, crop varieties and farming practices with a qualified agricultural expert.",

    locationPlaceholder: isKannada
      ? "ಉದಾಹರಣೆ: ಪುತ್ತೂರು, ಕರ್ನಾಟಕ"
      : "Example: Puttur, Karnataka",

    cropPlaceholder: isKannada
      ? "ಉದಾಹರಣೆ: ಟೊಮೇಟೊ, ಭತ್ತ, ತೆಂಗು"
      : "Example: Tomato, Rice, Coconut"

  };

  // ======================================
  // HANDLE INPUT CHANGES
  // ======================================

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

  };

  // ======================================
  // GENERATE AI FARMING PLAN
  // ======================================

  const generatePlan = async (e) => {

    e.preventDefault();

    setLoading(true);
    setError("");
    setPlan(null);

    try {

      const userId = user.id || user._id;

      if (!userId) {
        throw new Error(
          "User ID not found. Please log in again."
        );
      }

      const response = await axios.post(
        `${API_URL}/api/farms/generate`,

        {
          ...form,
          landSize: Number(form.landSize),
          userId
        },

        {
          headers: {
            "Content-Type": "application/json",

            ...(localStorage.getItem("token")
              ? {
                  Authorization: `Bearer ${localStorage.getItem("token")}`
                }
              : {})
          },

          timeout: 120000
        }
      );

      if (!response.data.plan) {
        throw new Error(
          "AI response did not contain a farming plan."
        );
      }

      setPlan(response.data.plan);

    } catch (err) {

      console.error("Crop Planner Error:", err);

      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        "Unable to generate farming plan."
      );

    } finally {

      setLoading(false);

    }

  };

  // ======================================
  // PAGE DESIGN
  // ======================================

  return (

    <div className="mx-auto max-w-5xl">

      {/* PAGE HEADING */}

      <div className="mb-8">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-green-100 p-3 text-green-800">
            <Sprout size={30} />
          </div>

          <div>

            <h1 className="text-3xl font-bold text-green-900">
              {text.heading}
            </h1>

            <p className="mt-1 text-gray-500">
              {text.subtitle}
            </p>

          </div>

        </div>

      </div>

      {/* FARM DETAILS FORM */}

      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm md:p-8">

        <h2 className="mb-2 text-xl font-bold text-gray-800">
          {text.formHeading}
        </h2>

        <p className="mb-7 text-sm text-gray-500">
          {text.formDescription}
        </p>

        <form
          onSubmit={generatePlan}
          className="space-y-5"
        >

          {/* LOCATION */}

          <div>

            <label className="font-semibold text-gray-700">
              {text.location}
            </label>

            <div className="relative mt-2">

              <MapPin
                className="absolute left-3 top-3.5 text-green-700"
                size={20}
              />

              <input
                type="text"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder={text.locationPlaceholder}
                required
                className="w-full rounded-xl border border-gray-200 p-3 pl-11 outline-none focus:ring-2 focus:ring-green-500"
              />

            </div>

          </div>

          {/* CROP NAME */}

          <div>

            <label className="font-semibold text-gray-700">
              {text.cropName}
            </label>

            <input
              type="text"
              name="cropName"
              value={form.cropName}
              onChange={handleChange}
              placeholder={text.cropPlaceholder}
              required
              className="mt-2 w-full rounded-xl border border-gray-200 p-3 outline-none focus:ring-2 focus:ring-green-500"
            />

          </div>

          {/* LAND SIZE */}

          <div>

            <label className="font-semibold text-gray-700">
              {text.landSize}
            </label>

            <input
              type="number"
              name="landSize"
              value={form.landSize}
              onChange={handleChange}
              min="0.01"
              step="any"
              placeholder="Example: 1"
              required
              className="mt-2 w-full rounded-xl border border-gray-200 p-3 outline-none focus:ring-2 focus:ring-green-500"
            />

          </div>

          {/* SOIL TYPE */}

          <div>

            <label className="font-semibold text-gray-700">
              {text.soilType}
            </label>

            <select
              name="soilType"
              value={form.soilType}
              onChange={handleChange}
              required
              className="mt-2 w-full rounded-xl border border-gray-200 bg-white p-3 outline-none focus:ring-2 focus:ring-green-500"
            >

              <option value="">
                {text.selectSoil}
              </option>

              <option value="Red Soil">
                {isKannada ? "ಕೆಂಪು ಮಣ್ಣು" : "Red Soil"}
              </option>

              <option value="Black Soil">
                {isKannada ? "ಕಪ್ಪು ಮಣ್ಣು" : "Black Soil"}
              </option>

              <option value="Laterite Soil">
                {isKannada ? "ಲ್ಯಾಟರೈಟ್ ಮಣ್ಣು" : "Laterite Soil"}
              </option>

              <option value="Alluvial Soil">
                {isKannada ? "ಮೆಕ್ಕಲು ಮಣ್ಣು" : "Alluvial Soil"}
              </option>

              <option value="Sandy Soil">
                {isKannada ? "ಮರಳು ಮಣ್ಣು" : "Sandy Soil"}
              </option>

              <option value="Clay Soil">
                {isKannada ? "ಜೇಡಿ ಮಣ್ಣು" : "Clay Soil"}
              </option>

            </select>

          </div>

          {/* IRRIGATION */}

          <div>

            <label className="font-semibold text-gray-700">
              {text.irrigation}
            </label>

            <select
              name="irrigation"
              value={form.irrigation}
              onChange={handleChange}
              required
              className="mt-2 w-full rounded-xl border border-gray-200 bg-white p-3 outline-none focus:ring-2 focus:ring-green-500"
            >

              <option value="">
                {text.selectIrrigation}
              </option>

              <option value="Drip Irrigation">
                {isKannada ? "ಹನಿ ನೀರಾವರಿ" : "Drip Irrigation"}
              </option>

              <option value="Rainfed">
                {isKannada ? "ಮಳೆ ಆಧಾರಿತ" : "Rainfed"}
              </option>

              <option value="Borewell">
                {isKannada ? "ಬೋರ್‌ವೆಲ್" : "Borewell"}
              </option>

              <option value="Canal">
                {isKannada ? "ಕಾಲುವೆ ನೀರಾವರಿ" : "Canal"}
              </option>

              <option value="Sprinkler">
                {isKannada ? "ತುಂತುರು ನೀರಾವರಿ" : "Sprinkler"}
              </option>

            </select>

          </div>

          {/* SOWING DATE */}

          <div>

            <label className="font-semibold text-gray-700">
              {text.sowingDate}
            </label>

            <div className="relative mt-2">

              <Calendar
                className="absolute left-3 top-3.5 text-green-700"
                size={20}
              />

              <input
                type="date"
                name="sowingDate"
                value={form.sowingDate}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-200 p-3 pl-11 outline-none focus:ring-2 focus:ring-green-500"
              />

            </div>

          </div>

          {/* GENERATE BUTTON */}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-3 rounded-xl bg-green-700 p-4 font-bold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
          >

            {loading ? (

              <>
                <Loader2
                  className="animate-spin"
                  size={21}
                />

                {text.generating}
              </>

            ) : (

              <>
                <Sprout size={21} />

                {text.generate}
              </>

            )}

          </button>

        </form>

        {/* ERROR MESSAGE */}

        {error && (

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">

            <AlertTriangle
              size={22}
              className="mt-0.5 shrink-0"
            />

            <div>

              <h3 className="font-bold">
                {text.unable}
              </h3>

              <p className="mt-1 text-sm">
                {error}
              </p>

            </div>

          </div>

        )}

      </div>

      {/* GENERATED AI FARMING PLAN */}

      {plan && (

        <div className="mt-8 rounded-2xl border border-gray-100 bg-gray-50 p-5 md:p-8">

          {/* PLAN HEADING */}

          <div className="mb-7 flex items-center gap-3">

            <div className="rounded-xl bg-green-100 p-3 text-green-800">
              <Leaf size={28} />
            </div>

            <div>

              <h2 className="text-2xl font-bold text-green-900">
                {text.yourPlan}
              </h2>

              <p className="text-sm text-gray-500">
                {text.generated}
              </p>

            </div>

          </div>

          {/* CROP OVERVIEW */}

          <div className="mb-6 rounded-xl border border-green-100 bg-white p-6">

            <h3 className="mb-3 text-lg font-bold text-green-900">
              {text.cropOverview}
            </h3>

            <p className="leading-7 text-gray-700">
              {getBilingualText(plan.cropOverview, language)}
            </p>

          </div>

          {/* SOIL */}

          <RecommendationSection
            title={text.soilRecommendations}
            items={plan.soilRecommendations}
            icon={FlaskConical}
            language={language}
          />

          {/* IRRIGATION */}

          <RecommendationSection
            title={text.irrigationPlan}
            items={plan.irrigationPlan}
            icon={Droplets}
            language={language}
          />

          {/* FERTILIZER */}

          <RecommendationSection
            title={text.fertilizer}
            items={plan.fertilizerGuidance}
            icon={Leaf}
            language={language}
          />

          {/* WEEKLY ACTIVITIES */}

          <RecommendationSection
            title={text.weeklyActivities}
            items={plan.weeklyActivities}
            icon={CalendarDays}
            language={language}
          />

          {/* RISKS */}

          <RecommendationSection
            title={text.risks}
            items={plan.potentialRisks}
            icon={AlertTriangle}
            language={language}
          />

          {/* HARVEST */}

          <RecommendationSection
            title={text.harvest}
            items={plan.harvestGuidance}
            icon={Sprout}
            language={language}
          />

          {/* EXPLANATION */}

          <div className="rounded-xl bg-green-50 p-5">

            <h3 className="mb-3 font-bold text-green-900">
              {text.explanation}
            </h3>

            <p className="leading-7 text-gray-700">
              {getBilingualText(plan.explanation, language)}
            </p>

          </div>

          {/* DISCLAIMER */}

          <p className="mt-5 text-xs leading-6 text-gray-500">
            {text.disclaimer}
          </p>

        </div>

      )}

    </div>

  );

}

export default CropPlanner;