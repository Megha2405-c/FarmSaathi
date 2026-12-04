import React, {
  createContext,
  useContext,
  useState
} from "react";

const LanguageContext = createContext();

const translations = {
  en: {
    dashboard: "Dashboard",
    cropPlanner: "AI Crop Planner",
    myPlans: "My Farming Plans",
    weather: "Weather",
    marketPrices: "Market Prices",
    aiAssistant: "AI Assistant",
    diseaseDetection: "Disease Detection",
    farmProfile: "Farm Profile",
    menu: "MENU",
    farmerAccount: "Farmer Account",
    logout: "Logout",
    welcome: "Welcome",
    smartFarming: "Smart Farming Platform",
    greeting: "Good day",
    welcomeMessage:
      "Make smarter farming decisions with AI-powered crop planning, weather intelligence and market insights.",
    createPlan: "Create Farming Plan",
    farmOverview: "Your Farm Overview",
    overviewDescription: "Quick insights into your farming activities.",
    myCrops: "My Crops",
    totalCrops: "Total unique crops in your saved plans",
    farmPlans: "Farm Plans",
    totalPlans: "Total saved farming plans",
    explore: "Explore FarmSaathi",
    exploreDescription: "Smart tools to help you manage your farm better.",
    exploreButton: "Explore",
    betterDecisions: "Better Decisions. Better Harvests.",
    footer: "Smart Farming for a Better Tomorrow"
  },

  kn: {
    dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    cropPlanner: "AI ಬೆಳೆ ಯೋಜಕ",
    myPlans: "ನನ್ನ ಕೃಷಿ ಯೋಜನೆಗಳು",
    weather: "ಹವಾಮಾನ",
    marketPrices: "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು",
    aiAssistant: "AI ಸಹಾಯಕ",
    diseaseDetection: "ಬೆಳೆ ರೋಗ ಪತ್ತೆ",
    farmProfile: "ಕೃಷಿ ಪ್ರೊಫೈಲ್",
    menu: "ಮೆನು",
    farmerAccount: "ರೈತರ ಖಾತೆ",
    logout: "ಲಾಗ್ ಔಟ್",
    welcome: "ನಮಸ್ಕಾರ",
    smartFarming: "ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ವೇದಿಕೆ",
    greeting: "ನಮಸ್ಕಾರ",
    welcomeMessage:
      "AI ಆಧಾರಿತ ಬೆಳೆ ಯೋಜನೆ, ಹವಾಮಾನ ಮಾಹಿತಿ ಮತ್ತು ಮಾರುಕಟ್ಟೆ ವಿವರಗಳೊಂದಿಗೆ ಉತ್ತಮ ಕೃಷಿ ನಿರ್ಧಾರಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ.",
    createPlan: "ಕೃಷಿ ಯೋಜನೆ ರಚಿಸಿ",
    farmOverview: "ನಿಮ್ಮ ಕೃಷಿಯ ಅವಲೋಕನ",
    overviewDescription: "ನಿಮ್ಮ ಕೃಷಿ ಚಟುವಟಿಕೆಗಳ ಸಂಕ್ಷಿಪ್ತ ಮಾಹಿತಿ.",
    myCrops: "ನನ್ನ ಬೆಳೆಗಳು",
    totalCrops: "ನಿಮ್ಮ ಉಳಿಸಿದ ಯೋಜನೆಗಳಲ್ಲಿರುವ ಒಟ್ಟು ಬೆಳೆಗಳು",
    farmPlans: "ಕೃಷಿ ಯೋಜನೆಗಳು",
    totalPlans: "ಉಳಿಸಿದ ಒಟ್ಟು ಕೃಷಿ ಯೋಜನೆಗಳು",
    explore: "FarmSaathi ಅನ್ವೇಷಿಸಿ",
    exploreDescription: "ನಿಮ್ಮ ಕೃಷಿಯನ್ನು ಉತ್ತಮವಾಗಿ ನಿರ್ವಹಿಸಲು ಸ್ಮಾರ್ಟ್ ಸಾಧನಗಳು.",
    exploreButton: "ವೀಕ್ಷಿಸಿ",
    betterDecisions: "ಉತ್ತಮ ನಿರ್ಧಾರಗಳು. ಉತ್ತಮ ಫಸಲು.",
    footer: "ಉತ್ತಮ ಭವಿಷ್ಯಕ್ಕಾಗಿ ಸ್ಮಾರ್ಟ್ ಕೃಷಿ"
  }
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem("farmsaathi-language") || "en";
  });

  const changeLanguage = (newLanguage) => {
    setLanguage(newLanguage);
    localStorage.setItem("farmsaathi-language", newLanguage);
  };

  const t = (key) => {
    return translations[language]?.[key] || key;
  };

  return (
    <LanguageContext.Provider
      value={{ language, changeLanguage, t }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}