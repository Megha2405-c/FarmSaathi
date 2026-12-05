import React, { useEffect, useState } from "react";

import {
  CloudSun,
  Sun,
  Cloud,
  CloudRain,
  CloudDrizzle,
  Wind,
  Droplets,
  Thermometer,
  MapPin,
  RefreshCw,
  Loader2,
  AlertTriangle
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import "./Weather.css";

import API_URL from "../api";

const API = `${API_URL}/api/ai`;

// ======================================
// WEATHER DESCRIPTIONS
// ======================================

const getWeatherDescription = (code, language) => {
  const kannada = language === "kn";

  if (code === 0) return kannada ? "ಸ್ವಚ್ಛ ಆಕಾಶ" : "Clear Sky";
  if ([1, 2].includes(code)) return kannada ? "ಭಾಗಶಃ ಮೋಡ ಕವಿದಿದೆ" : "Partly Cloudy";
  if (code === 3) return kannada ? "ಮೋಡ ಕವಿದಿದೆ" : "Overcast";
  if ([45, 48].includes(code)) return kannada ? "ಮಂಜು" : "Foggy";
  if ([51, 53, 55].includes(code)) return kannada ? "ತುಂತುರು ಮಳೆ" : "Drizzle";
  if ([61, 63, 65].includes(code)) return kannada ? "ಮಳೆ" : "Rain";
  if ([66, 67].includes(code)) return kannada ? "ಘನೀಕರಿಸುವ ಮಳೆ" : "Freezing Rain";
  if ([71, 73, 75].includes(code)) return kannada ? "ಹಿಮಪಾತ" : "Snowfall";
  if ([80, 81, 82].includes(code)) return kannada ? "ಮಳೆಯ ಸುರಿಮಳೆ" : "Rain Showers";
  if ([95, 96, 99].includes(code)) return kannada ? "ಗುಡುಗು ಸಹಿತ ಮಳೆ" : "Thunderstorm";

  return kannada ? "ಹವಾಮಾನ ಲಭ್ಯವಿಲ್ಲ" : "Weather Unavailable";
};

// ======================================
// WEATHER ICON
// ======================================

const getWeatherIcon = (code) => {
  if (code === 0) return Sun;
  if ([1, 2, 3].includes(code)) return CloudSun;
  if ([45, 48].includes(code)) return Cloud;
  if ([51, 53, 55].includes(code)) return CloudDrizzle;

  if ([61, 63, 65, 80, 81, 82, 95, 96, 99].includes(code)) {
    return CloudRain;
  }

  return Cloud;
};

// ======================================
// MAIN WEATHER COMPONENT
// ======================================

function Weather() {

  const { language } = useLanguage();

  const isKannada = language === "kn";

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const userId = user.id || user._id;

  const [locations, setLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState("");
  const [weather, setWeather] = useState(null);

  const [loading, setLoading] = useState(true);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [error, setError] = useState("");

  // ======================================
  // TRANSLATIONS
  // ======================================

  const text = {

    tag: isKannada
      ? "FARMSAATHI ಹವಾಮಾನ"
      : "FARMSAATHI WEATHER",

    heading: isKannada
      ? "ಹವಾಮಾನ ಮಾಹಿತಿ"
      : "Weather Intelligence",

    subtitle: isKannada
      ? "ಉತ್ತಮ ಕೃಷಿ ನಿರ್ಧಾರಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಲು ಹವಾಮಾನ ಮಾಹಿತಿಯನ್ನು ಪಡೆಯಿರಿ."
      : "Weather insights to help you make smarter farming decisions.",

    refresh: isKannada
      ? "ಮತ್ತೆ ನವೀಕರಿಸಿ"
      : "Refresh",

    location: isKannada
      ? "ಕೃಷಿ ಸ್ಥಳವನ್ನು ಆಯ್ಕೆಮಾಡಿ"
      : "Select Farm Location",

    loadingLocations: isKannada
      ? "ನಿಮ್ಮ ಕೃಷಿ ಸ್ಥಳಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ..."
      : "Loading your farm locations...",

    fetchingWeather: isKannada
      ? "ಪ್ರಸ್ತುತ ಹವಾಮಾನ ಮಾಹಿತಿಯನ್ನು ಪಡೆಯಲಾಗುತ್ತಿದೆ..."
      : "Fetching live weather information...",

    currentWeather: isKannada
      ? "ಪ್ರಸ್ತುತ ಹವಾಮಾನ"
      : "CURRENT WEATHER",

    feelsLike: isKannada
      ? "ಅನುಭವವಾಗುವ ತಾಪಮಾನ"
      : "Feels Like",

    humidity: isKannada
      ? "ತೇವಾಂಶ"
      : "Humidity",

    windSpeed: isKannada
      ? "ಗಾಳಿಯ ವೇಗ"
      : "Wind Speed",

    rainfall: isKannada
      ? "ಪ್ರಸ್ತುತ ಮಳೆ"
      : "Current Rainfall",

    forecast: isKannada
      ? "5 ದಿನಗಳ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ"
      : "5-Day Weather Forecast",

    forecastSubtitle: isKannada
      ? "ನಿಮ್ಮ ಕೃಷಿ ಪ್ರದೇಶದ ನಿರೀಕ್ಷಿತ ಹವಾಮಾನ ಪರಿಸ್ಥಿತಿಗಳು."
      : "Expected weather conditions for your farm.",

    rain: isKannada
      ? "ಮಳೆ ಸಾಧ್ಯತೆ"
      : "rain",

    advice: isKannada
      ? "ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ಸಲಹೆ"
      : "Smart Farming Advice",

    adviceDescription: isKannada
      ? "ಪ್ರದರ್ಶಿಸಲಾದ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆಯ ಆಧಾರದ ಮೇಲೆ ಸಾಮಾನ್ಯ ಮಾರ್ಗದರ್ಶನ."
      : "General guidance based on the displayed weather forecast.",

    credit: isKannada
      ? "ಹವಾಮಾನ ಮಾಹಿತಿ ಒದಗಿಸುವವರು"
      : "Weather data by",

    loginError: isKannada
      ? "ದಯವಿಟ್ಟು ಮತ್ತೆ ಲಾಗಿನ್ ಮಾಡಿ."
      : "Please log in again.",

    locationError: isKannada
      ? "ಕೃಷಿ ಸ್ಥಳಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ."
      : "Unable to load farm locations.",

    noLocation: isKannada
      ? "ಯಾವುದೇ ಉಳಿಸಿದ ಕೃಷಿ ಸ್ಥಳ ಕಂಡುಬಂದಿಲ್ಲ. ಮೊದಲು ಕೃಷಿ ಯೋಜನೆಯನ್ನು ರಚಿಸಿ."
      : "No saved farm location found. Generate a farming plan first.",

    notFound: isKannada
      ? "ಈ ಕೃಷಿ ಸ್ಥಳವನ್ನು ಕಂಡುಹಿಡಿಯಲಾಗಲಿಲ್ಲ. ಉಳಿಸಿದ ಸ್ಥಳವನ್ನು ಪರಿಶೀಲಿಸಿ."
      : "Could not find this farm location. Please check the saved location.",

    weatherError: isKannada
      ? "ಹವಾಮಾನ ಮಾಹಿತಿಯನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ."
      : "Unable to fetch weather information.",

    loadingError: isKannada
      ? "ಹವಾಮಾನವನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ."
      : "Unable to load weather."

  };

  // ======================================
  // FETCH SAVED FARM LOCATIONS
  // ======================================

  useEffect(() => {

    const fetchFarmLocations = async () => {

      try {

        setLoading(true);
        setError("");

        if (!userId) {
          throw new Error(text.loginError);
        }

       const response = await fetch(
  `${API_URL}/api/farms/my-plans?userId=${encodeURIComponent(userId)}`,
  {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token") || ""}`
    }
  }
);

const contentType = response.headers.get("content-type") || "";

if (!contentType.includes("application/json")) {
  throw new Error("Invalid response from server");
}

const data = await response.json();

if (!response.ok) {
  throw new Error(data.message || "Unable to load farm details");
}

        const uniqueLocations = [
          ...new Set(
            (data.farms || [])
              .map((farm) => farm.location?.trim())
              .filter(Boolean)
          )
        ];

        setLocations(uniqueLocations);

        if (uniqueLocations.length > 0) {

          setSelectedLocation(uniqueLocations[0]);

        } else {

          setError(text.noLocation);

        }

      } catch (err) {

        console.error("Farm location error:", err);

        setError(err.message || text.locationError);

      } finally {

        setLoading(false);

      }

    };

    fetchFarmLocations();

  }, [userId]);

  // ======================================
  // FETCH WEATHER
  // ======================================

  const fetchWeather = async (location) => {

    if (!location) return;

    try {

      setWeatherLoading(true);
      setError("");
      setWeather(null);

      const searchName = location.includes(",")
        ? location
        : `${location}, India`;

      // GEOCODING

      const geoUrl = new URL(
        "https://geocoding-api.open-meteo.com/v1/search"
      );

      geoUrl.search = new URLSearchParams({
        name: searchName,
        count: "1",
        language: "en",
        format: "json"
      });

      const geoResponse = await fetch(geoUrl);
      const geoData = await geoResponse.json();

      if (!geoResponse.ok || !geoData.results?.length) {

        throw new Error(text.notFound);

      }

      const place = geoData.results[0];

      // WEATHER FORECAST

      const weatherUrl = new URL(
        "https://api.open-meteo.com/v1/forecast"
      );

      weatherUrl.search = new URLSearchParams({

        latitude: place.latitude,
        longitude: place.longitude,

        current:
          "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m",

        daily:
          "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum",

        timezone: "auto",
        forecast_days: "5"

      });

      const weatherResponse = await fetch(weatherUrl);
      const weatherData = await weatherResponse.json();

      if (!weatherResponse.ok) {
        throw new Error(text.weatherError);
      }

      setWeather({
        ...weatherData,
        place
      });

    } catch (err) {

      console.error("Weather error:", err);

      setError(err.message || text.loadingError);

    } finally {

      setWeatherLoading(false);

    }

  };

  // ======================================
  // AUTO FETCH WHEN LOCATION CHANGES
  // ======================================

  useEffect(() => {

    if (selectedLocation) {
      fetchWeather(selectedLocation);
    }

  }, [selectedLocation]);

  // ======================================
  // FARMING ADVICE
  // ======================================

  const getFarmingAdvice = () => {

    if (!weather?.current) return "";

    const temperature = weather.current.temperature_2m;

    const rainfall =
      weather.daily.precipitation_probability_max[0] || 0;

    if (rainfall >= 70) {

      return isKannada
        ? "ಮಳೆಯಾಗುವ ಹೆಚ್ಚಿನ ಸಾಧ್ಯತೆ ಇದೆ. ಅನಗತ್ಯ ನೀರಾವರಿಯನ್ನು ತಪ್ಪಿಸಿ ಮತ್ತು ಮಳೆಯ ನಿರೀಕ್ಷೆಯಿದ್ದರೆ ಕೀಟನಾಶಕ ಸಿಂಪಡಿಸುವುದನ್ನು ಮುಂದೂಡಿ."
        : "High chance of rain. Avoid unnecessary irrigation and postpone pesticide spraying if rain is expected.";

    }

    if (temperature >= 35) {

      return isKannada
        ? "ಹೆಚ್ಚಿನ ತಾಪಮಾನ ಕಂಡುಬಂದಿದೆ. ಮಣ್ಣಿನ ತೇವಾಂಶವನ್ನು ಗಮನಿಸಿ ಮತ್ತು ಅಗತ್ಯವಿದ್ದಾಗ ನೀರಾವರಿ ಒದಗಿಸಿ."
        : "High temperature detected. Monitor soil moisture and provide irrigation when needed.";

    }

    if (rainfall <= 20 && temperature >= 30) {

      return isKannada
        ? "ಮಳೆಯ ಸಾಧ್ಯತೆ ಕಡಿಮೆ ಇದೆ. ಮಣ್ಣಿನ ತೇವಾಂಶವನ್ನು ನಿಯಮಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ ಮತ್ತು ನೀರಾವರಿಯನ್ನು ಎಚ್ಚರಿಕೆಯಿಂದ ಯೋಜಿಸಿ."
        : "Low chance of rain. Check soil moisture regularly and plan irrigation carefully.";

    }

    return isKannada
      ? "ಹವಾಮಾನ ಪರಿಸ್ಥಿತಿಗಳು ಅನುಕೂಲಕರವಾಗಿವೆ. ಬೆಳೆಗಳನ್ನು ನಿಯಮಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಕೃಷಿ ಚಟುವಟಿಕೆಗಳನ್ನು ಮುಂದುವರಿಸಿ."
      : "Weather conditions appear relatively favourable. Continue regular crop monitoring and farm activities.";

  };

  // ======================================
  // LOADING SCREEN
  // ======================================

  if (loading) {

    return (

      <div className="weather-message">

        <Loader2
          className="weather-spin"
          size={30}
        />

        <p>{text.loadingLocations}</p>

      </div>

    );

  }

  const current = weather?.current;
  const daily = weather?.daily;

  const CurrentIcon = current
    ? getWeatherIcon(current.weather_code)
    : CloudSun;

  // ======================================
  // MAIN WEATHER PAGE
  // ======================================

  return (

    <div className="weather-page">

      {/* HEADING */}

      <div className="weather-heading">

        <div>

          <span className="weather-tag">
            {text.tag}
          </span>

          <h1>{text.heading}</h1>

          <p>{text.subtitle}</p>

        </div>

        <button
          className="weather-refresh"
          onClick={() => fetchWeather(selectedLocation)}
          disabled={!selectedLocation || weatherLoading}
        >

          <RefreshCw size={17} />

          {text.refresh}

        </button>

      </div>

      {/* LOCATION SELECTOR */}

      {locations.length > 0 && (

        <div className="weather-location-select">

          <MapPin size={20} />

          <div>

            <label>{text.location}</label>

            <select
              value={selectedLocation}
              onChange={(e) =>
                setSelectedLocation(e.target.value)
              }
            >

              {locations.map((location) => (

                <option
                  key={location}
                  value={location}
                >
                  {location}
                </option>

              ))}

            </select>

          </div>

        </div>

      )}

      {/* ERROR */}

      {error && (

        <div className="weather-error">

          <AlertTriangle size={20} />

          {error}

        </div>

      )}

      {/* WEATHER LOADING */}

      {weatherLoading && (

        <div className="weather-message">

          <Loader2
            className="weather-spin"
            size={30}
          />

          <p>{text.fetchingWeather}</p>

        </div>

      )}

      {/* WEATHER DATA */}

      {current && daily && (

        <>

          {/* CURRENT WEATHER */}

          <section className="current-weather-card">

            <div className="current-weather-left">

              <p className="weather-small-label">
                {text.currentWeather}
              </p>

              <h2>
                {weather.place.name},{" "}
                {weather.place.admin1 || weather.place.country}
              </h2>

              <div className="temperature">
                {Math.round(current.temperature_2m)}°C
              </div>

              <p className="weather-condition">

                {getWeatherDescription(
                  current.weather_code,
                  language
                )}

              </p>

              <p className="feels-like">

                {text.feelsLike}{" "}
                {Math.round(current.apparent_temperature)}°C

              </p>

            </div>

            <div className="current-weather-icon">

              <CurrentIcon
                size={105}
                strokeWidth={1.3}
              />

            </div>

          </section>

          {/* WEATHER STATISTICS */}

          <section className="weather-stats-grid">

            <div className="weather-stat-card">

              <Thermometer size={25} />

              <p>{text.feelsLike}</p>

              <h3>
                {Math.round(current.apparent_temperature)}°C
              </h3>

            </div>

            <div className="weather-stat-card">

              <Droplets size={25} />

              <p>{text.humidity}</p>

              <h3>
                {current.relative_humidity_2m}%
              </h3>

            </div>

            <div className="weather-stat-card">

              <Wind size={25} />

              <p>{text.windSpeed}</p>

              <h3>
                {current.wind_speed_10m} km/h
              </h3>

            </div>

            <div className="weather-stat-card">

              <CloudRain size={25} />

              <p>{text.rainfall}</p>

              <h3>
                {current.precipitation} mm
              </h3>

            </div>

          </section>

          {/* FIVE-DAY FORECAST */}

          <section className="forecast-section">

            <h2>{text.forecast}</h2>

            <p className="forecast-subtitle">
              {text.forecastSubtitle}
            </p>

            <div className="forecast-grid">

              {daily.time.map((date, index) => {

                const Icon = getWeatherIcon(
                  daily.weather_code[index]
                );

                return (

                  <div
                    className="forecast-card"
                    key={date}
                  >

                    <h4>

                      {new Date(
                        `${date}T00:00:00`
                      ).toLocaleDateString(
                        isKannada ? "kn-IN" : "en-IN",
                        { weekday: "short" }
                      )}

                    </h4>

                    <p className="forecast-date">
                      {date}
                    </p>

                    <Icon size={35} />

                    <p className="forecast-condition">

                      {getWeatherDescription(
                        daily.weather_code[index],
                        language
                      )}

                    </p>

                    <h3>

                      {Math.round(
                        daily.temperature_2m_max[index]
                      )}°

                      <span>

                        {" "}/{" "}

                        {Math.round(
                          daily.temperature_2m_min[index]
                        )}°

                      </span>

                    </h3>

                    <p className="rain-chance">

                      <Droplets size={15} />

                      {daily.precipitation_probability_max[index]}%

                      {" "}

                      {text.rain}

                    </p>

                  </div>

                );

              })}

            </div>

          </section>

          {/* FARMING ADVICE */}

          <section className="farming-advice">

            <div className="advice-icon">

              <CloudSun size={30} />

            </div>

            <div>

              <h2>{text.advice}</h2>

              <p>{getFarmingAdvice()}</p>

              <small>
                {text.adviceDescription}
              </small>

            </div>

          </section>

          {/* WEATHER CREDIT */}

          <p className="weather-credit">

            {text.credit}{" "}

            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
            >
              Open-Meteo.com
            </a>

          </p>

        </>

      )}

    </div>

  );

}

export default Weather;