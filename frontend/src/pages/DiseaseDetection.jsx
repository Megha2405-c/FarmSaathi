import React, { useState } from "react";
import axios from "axios";
import {
  Upload,
  Image as ImageIcon,
  Leaf,
  Loader2,
  AlertTriangle,
  CheckCircle,
  X
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";

import API_URL from "../api";

const API = `${API_URL}/api/ai`;

function DiseaseDetection() {
  const { language } = useLanguage();
  const isKannada = language === "kn";

  const text = (english, kannada) =>
    isKannada ? kannada : english;

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  // SELECT IMAGE

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError(text(
        "Please select a valid image.",
        "ದಯವಿಟ್ಟು ಸರಿಯಾದ ಚಿತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ."
      ));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(text(
        "Image size must be less than 5 MB.",
        "ಚಿತ್ರದ ಗಾತ್ರ 5 MB ಗಿಂತ ಕಡಿಮೆ ಇರಬೇಕು."
      ));
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult("");
    setError("");
  };

  // ANALYZE IMAGE

  const analyzeImage = async () => {
    if (!image) {
      setError(text(
        "Please upload a crop image first.",
        "ಮೊದಲು ಬೆಳೆಯ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ."
      ));
      return;
    }

    setLoading(true);
    setError("");
    setResult("");

    try {
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => {
          const data = reader.result.toString().split(",")[1];
          resolve(data);
        };

        reader.onerror = reject;
        reader.readAsDataURL(image);
      });

      const response = await axios.post(
        `${API}/detect-disease`,
        {
          image: base64,
          mimeType: image.type,
          language
        },
        {
          timeout: 60000
        }
      );

      setResult(response.data.result);

    } catch (err) {
      console.error("Disease detection error:", err);

      setError(
        err.response?.data?.message ||
        text(
          "Unable to analyze the image. Please try again.",
          "ಚಿತ್ರವನ್ನು ವಿಶ್ಲೇಷಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
        )
      );

    } finally {
      setLoading(false);
    }
  };

  // REMOVE IMAGE

  const removeImage = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setImage(null);
    setPreview("");
    setResult("");
    setError("");
  };

  return (
    <div className="mx-auto max-w-5xl">

      {/* HEADER */}

      <div className="mb-7 flex items-center gap-3">

        <div className="rounded-xl bg-green-100 p-3 text-green-800">
          <Leaf size={30} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-green-900">
            {text(
              "AI Crop Disease Detection",
              "AI ಬೆಳೆ ರೋಗ ಪತ್ತೆ"
            )}
          </h1>

          <p className="text-sm text-gray-500">
            {text(
              "Upload a leaf image to identify possible crop diseases.",
              "ಸಂಭಾವ್ಯ ಬೆಳೆ ರೋಗಗಳನ್ನು ಗುರುತಿಸಲು ಎಲೆಯ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ."
            )}
          </p>
        </div>

      </div>

      {/* UPLOAD CARD */}

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

        <h2 className="mb-2 text-lg font-bold text-green-900">
          {text("Upload Crop Image", "ಬೆಳೆಯ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ")}
        </h2>

        <p className="mb-5 text-sm text-gray-500">
          {text(
            "Choose a clear photograph of the affected leaf.",
            "ಬಾಧಿತ ಎಲೆಯ ಸ್ಪಷ್ಟ ಚಿತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ."
          )}
        </p>

        {!preview ? (

          <label className="flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-green-300 bg-green-50 p-8 text-center transition hover:bg-green-100">

            <div className="mb-4 rounded-full bg-white p-5 text-green-700 shadow-sm">
              <Upload size={35} />
            </div>

            <h3 className="font-bold text-green-900">
              {text(
                "Click to upload an image",
                "ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಲು ಕ್ಲಿಕ್ ಮಾಡಿ"
              )}
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {text(
                "PNG, JPG or JPEG (Maximum 5 MB)",
                "PNG, JPG ಅಥವಾ JPEG (ಗರಿಷ್ಠ 5 MB)"
              )}
            </p>

            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handleImageChange}
            />

          </label>

        ) : (

          <div className="relative rounded-2xl border border-green-200 bg-green-50 p-4">

            <button
              onClick={removeImage}
              disabled={loading}
              className="absolute right-3 top-3 z-10 rounded-full bg-white p-2 text-red-600 shadow hover:bg-red-50 disabled:opacity-50"
            >
              <X size={20} />
            </button>

            <img
              src={preview}
              alt="Uploaded crop leaf"
              className="mx-auto max-h-80 rounded-xl object-contain"
            />

            <p className="mt-3 text-center text-sm font-semibold text-green-800">
              <ImageIcon size={16} className="mr-1 inline" />
              {image.name}
            </p>

          </div>

        )}

        {/* ANALYZE BUTTON */}

        <button
          onClick={analyzeImage}
          disabled={!image || loading}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 p-4 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
        >

          {loading ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              {text(
                "Analyzing Image...",
                "ಚಿತ್ರವನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ..."
              )}
            </>
          ) : (
            <>
              <Leaf size={20} />
              {text(
                "Detect Crop Disease",
                "ಬೆಳೆ ರೋಗವನ್ನು ಪತ್ತೆಹಚ್ಚಿ"
              )}
            </>
          )}

        </button>

        {/* ERROR */}

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            <AlertTriangle size={19} className="shrink-0" />
            {error}
          </div>
        )}

      </div>

      {/* RESULTS */}

      {result && (
        <div className="mt-7 rounded-2xl border border-green-200 bg-white p-6 shadow-sm">

          <div className="mb-5 flex items-center gap-3">

            <div className="rounded-full bg-green-100 p-3 text-green-700">
              <CheckCircle size={25} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-green-900">
                {text(
                  "Disease Analysis Result",
                  "ರೋಗ ವಿಶ್ಲೇಷಣೆಯ ಫಲಿತಾಂಶ"
                )}
              </h2>

              <p className="text-sm text-gray-500">
                {text(
                  "AI-generated image assessment",
                  "AI ರಚಿಸಿದ ಚಿತ್ರ ವಿಶ್ಲೇಷಣೆ"
                )}
              </p>
            </div>

          </div>

          <div className="whitespace-pre-wrap rounded-xl bg-green-50 p-5 text-sm leading-8 text-gray-800">
            {result}
          </div>

          <p className="mt-4 text-xs leading-6 text-gray-500">
            {text(
              "This is an AI-based preliminary assessment, not a confirmed diagnosis. Consult an agricultural expert before applying pesticides or treatments.",
              "ಇದು AI ಆಧಾರಿತ ಪ್ರಾಥಮಿಕ ವಿಶ್ಲೇಷಣೆ ಮಾತ್ರ; ಖಚಿತ ರೋಗನಿರ್ಣಯವಲ್ಲ. ಕೀಟನಾಶಕ ಅಥವಾ ಚಿಕಿತ್ಸೆಯನ್ನು ಬಳಸುವ ಮೊದಲು ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ."
            )}
          </p>

        </div>
      )}

    </div>
  );
}

export default DiseaseDetection;