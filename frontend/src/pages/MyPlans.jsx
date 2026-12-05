import React, { useEffect, useState } from "react";
import axios from "axios";

import {
  Sprout,
  MapPin,
  Calendar,
  Trash2,
  Eye,
  Loader2,
  Droplets,
  FlaskConical,
  Leaf,
  AlertTriangle,
  CalendarDays,
  X
} from "lucide-react";
import { translateData } from "../utils/translateData";
import { useLanguage } from "../context/LanguageContext";
import API_URL from "../api";

const API = `${API_URL}/api/farms`;

function MyPlans() {
  const { language } = useLanguage();
const isKannada = language === "kn";
  const [farms, setFarms] = useState([]);
  const [selectedFarm, setSelectedFarm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = user.id || user._id;

  const getHeaders = () => {
    const token = localStorage.getItem("token");

    return token
      ? { Authorization: `Bearer ${token}` }
      : {};
  };

  // Fetch all saved farming plans

  const fetchPlans = async () => {
    try {
      setLoading(true);
      setError("");

      if (!userId) {
        throw new Error("Please log in again.");
      }

      const response = await axios.get(`${API_URL}/api/farms/my-plans`, {
        params: { userId },
        headers: getHeaders()
      });

      setFarms(response.data.farms || []);

    } catch (err) {
      console.error("Fetch plans error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load farming plans."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  // View a saved farming plan

  const viewPlan = async (farmId) => {
    try {
      const response = await axios.get(`${API}/${farmId}`, {
        params: { userId },
        headers: getHeaders()
      });

      setSelectedFarm(response.data.farm);

    } catch (err) {
      console.error("View plan error:", err);

      alert(
        err.response?.data?.message ||
        "Unable to open farming plan."
      );
    }
  };

  // Delete a farming plan

  const deletePlan = async (farmId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this farming plan?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(`${API}/${farmId}`, {
        data: { userId },
        headers: getHeaders()
      });

      setFarms((previous) =>
        previous.filter((farm) => farm._id !== farmId)
      );

      if (selectedFarm?._id === farmId) {
        setSelectedFarm(null);
      }

    } catch (err) {
      console.error("Delete plan error:", err);

      alert(
        err.response?.data?.message ||
        "Unable to delete farming plan."
      );
    }
  };

  // Display English and Kannada

 const bilingualText = (value) => {
  if (!value) return null;

  // If AI returns a normal string
  if (typeof value === "string") {
    return (
      <p className="leading-7 text-gray-700">
        {translateData(value, language)}
      </p>
    );
  }

  // If AI returns English and Kannada versions
  const selectedText = isKannada
    ? value.kannada || value.english
    : value.english || value.kannada;

  return (
    <p className="leading-7 text-gray-700">
      {selectedText}
    </p>
  );
};

  // Reusable recommendation section

  const PlanSection = ({ title, items, icon: Icon }) => (
    <section className="mb-5 rounded-xl border border-gray-100 bg-white p-5">

      <div className="mb-4 flex items-center gap-3">

        <div className="rounded-lg bg-green-100 p-2 text-green-700">
          <Icon size={21} />
        </div>

        <h3 className="font-bold text-green-900">
          {title}
        </h3>

      </div>

      <div className="space-y-4">

        {Array.isArray(items) && items.map((item, index) => (
          <div key={index}>
            {bilingualText(item)}
          </div>
        ))}

      </div>

    </section>
  );

  // Loading screen

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-3 text-green-800">
        <Loader2 className="animate-spin" />
        Loading your farming plans...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl">

      {/* PAGE HEADING */}

      <div className="mb-8">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-green-100 p-3 text-green-800">
            <Sprout size={30} />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-green-900">
              My Farming Plans
            </h1>

            <p className="mt-1 text-gray-500">
              ನನ್ನ ಕೃಷಿ ಯೋಜನೆಗಳು
            </p>
          </div>

        </div>

        <p className="mt-4 text-gray-500">
          View and manage your saved AI-generated farming plans.
        </p>

      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          {error}

          <button
            onClick={fetchPlans}
            className="ml-3 font-bold underline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* EMPTY STATE */}

      {!error && farms.length === 0 && (
        <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center shadow-sm">

          <Sprout
            size={55}
            className="mx-auto mb-4 text-green-600"
          />

          <h2 className="text-xl font-bold text-gray-800">
            No Farming Plans Yet
          </h2>

          <p className="mt-2 text-gray-500">
            Generate your first AI farming plan to see it here.
          </p>

        </div>
      )}

      {/* SAVED FARMING PLAN CARDS */}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

        {farms.map((farm) => (
          <div
            key={farm._id}
            className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >

            <div className="mb-4 flex items-center justify-between">

              <div className="rounded-xl bg-green-100 p-3 text-green-700">
                <Sprout size={25} />
              </div>

              <button
                onClick={() => deletePlan(farm._id)}
                className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                title="Delete plan"
              >
                <Trash2 size={20} />
              </button>

            </div>

            <h2 className="text-xl font-bold text-green-900">
              {farm.cropName}
            </h2>

            <div className="mt-4 space-y-3 text-sm text-gray-600">

              <p className="flex items-center gap-2">
                <MapPin size={17} className="text-green-700" />
                {farm.location}
              </p>

              <p className="flex items-center gap-2">
                <Sprout size={17} className="text-green-700" />
                {farm.landSize} {isKannada ? "ಎಕರೆ" : "acres"}
              </p>

              <p className="flex items-center gap-2">
                <Droplets size={17} className="text-green-700" />
                {farm.irrigation}
              </p>

              <p className="flex items-center gap-2">
                <Calendar size={17} className="text-green-700" />
                {farm.sowingDate
                  ? new Date(farm.sowingDate).toLocaleDateString()
                  : "Date not provided"}
              </p>

            </div>

            <button
              onClick={() => viewPlan(farm._id)}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 p-3 font-semibold text-white hover:bg-green-800"
            >
              <Eye size={18} />
              View Farming Plan
            </button>

          </div>
        ))}

      </div>

      {/* COMPLETE FARMING PLAN MODAL */}

      {selectedFarm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-4">

          <div className="mx-auto my-8 max-w-4xl rounded-2xl bg-gray-50 p-5 shadow-xl md:p-8">

            <div className="mb-6 flex items-center justify-between">

              <div>
                <h2 className="text-2xl font-bold text-green-900">
                  {selectedFarm.cropName} Farming Plan
                </h2>

                <p className="text-sm text-gray-500">
                  {selectedFarm.location}
                </p>
              </div>

              <button
                onClick={() => setSelectedFarm(null)}
                className="rounded-lg p-2 hover:bg-gray-200"
              >
                <X size={24} />
              </button>

            </div>

            {selectedFarm.plan && (
              <>

                <section className="mb-5 rounded-xl border border-green-100 bg-white p-5">

                  <h3 className="mb-3 font-bold text-green-900">
                    Crop Overview | ಬೆಳೆ ಪರಿಚಯ
                  </h3>

                  {bilingualText(selectedFarm.plan.cropOverview)}

                </section>

                <PlanSection
                  title="Soil Recommendations | ಮಣ್ಣಿನ ಸಲಹೆಗಳು"
                  items={selectedFarm.plan.soilRecommendations}
                  icon={FlaskConical}
                />

                <PlanSection
                  title="Irrigation Plan | ನೀರಾವರಿ ಯೋಜನೆ"
                  items={selectedFarm.plan.irrigationPlan}
                  icon={Droplets}
                />

                <PlanSection
                  title="Fertilizer Guidance | ಗೊಬ್ಬರ ನಿರ್ವಹಣೆ"
                  items={selectedFarm.plan.fertilizerGuidance}
                  icon={Leaf}
                />

                <PlanSection
                  title="Weekly Activities | ವಾರದ ಚಟುವಟಿಕೆಗಳು"
                  items={selectedFarm.plan.weeklyActivities}
                  icon={CalendarDays}
                />

                <PlanSection
                  title="Potential Risks | ಸಂಭವನೀಯ ಅಪಾಯಗಳು"
                  items={selectedFarm.plan.potentialRisks}
                  icon={AlertTriangle}
                />

                <PlanSection
                  title="Harvest Guidance | ಕೊಯ್ಲು ಮಾರ್ಗದರ್ಶನ"
                  items={selectedFarm.plan.harvestGuidance}
                  icon={Sprout}
                />

                <section className="rounded-xl bg-green-100 p-5">

                  <h3 className="mb-3 font-bold text-green-900">
                    Explanation | ವಿವರಣೆ
                  </h3>

                  {bilingualText(selectedFarm.plan.explanation)}

                </section>

              </>
            )}

            {!selectedFarm.plan && (
              <p className="rounded-xl bg-yellow-50 p-4 text-yellow-800">
                This record does not contain a saved AI plan.
              </p>
            )}

          </div>

        </div>
      )}

    </div>
  );
}

export default MyPlans;