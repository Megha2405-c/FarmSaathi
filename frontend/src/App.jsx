import React, { useState, useEffect } from "react";
import axios from "axios";

import Weather from "./pages/Weather";
import MarketPrices from "./pages/MarketPrices";
import CropPlanner from "./pages/CropPlanner";
import MyPlans from "./pages/MyPlans";
import DiseaseDetection from "./pages/DiseaseDetection";
import AIAssistant from "./pages/AIAssistant";
import FarmProfile from "./pages/FarmProfile";
import Login from "./pages/Login";
import Register from "./pages/Register";

import { useLanguage } from "./context/LanguageContext";

import {
  LayoutDashboard,
  Sprout,
  CloudSun,
  TrendingUp,
  Bot,
  User,
  LogOut,
  Menu,
  X,
  Bell,
  ArrowUpRight,
  Droplets,
  Leaf,
  MapPin,
  ChevronRight,
  ShoppingBasket,
  CalendarDays,
  ClipboardList
} from "lucide-react";

import "./App.css";

// SIDEBAR NAVIGATION
const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "AI Crop Planner", icon: Sprout },
  { name: "My Farming Plans", icon: ClipboardList },
  { name: "Weather", icon: CloudSun },
  { name: "Market Prices", icon: TrendingUp },
  { name: "AI Assistant", icon: Bot },
  { name: "Disease Detection", icon: Leaf },
  { name: "Farm Profile", icon: User }
];

// PAGE TRANSLATIONS
const pageTranslations = {
  Dashboard: "dashboard",
  "AI Crop Planner": "cropPlanner",
  "My Farming Plans": "myPlans",
  Weather: "weather",
  "Market Prices": "marketPrices",
  "AI Assistant": "aiAssistant",
  "Disease Detection": "diseaseDetection",
  "Farm Profile": "farmProfile"
};

function App() {
  const { language, changeLanguage, t } = useLanguage();

  const isKannada = language === "kn";

  const text = (english, kannada) =>
    isKannada ? kannada : english;

  const translatedPage = (page) => {
    const translationKey = pageTranslations[page];
    return translationKey ? t(translationKey) : page;
  };

  // AUTHENTICATION STATE
  const [authUser, setAuthUser] = useState(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (!token || !savedUser) return null;

    try {
      return JSON.parse(savedUser);
    } catch {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      return null;
    }
  });

  const [showRegister, setShowRegister] = useState(false);

  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [dashboardStats, setDashboardStats] = useState({
    totalCrops: 0,
    totalPlans: 0
  });

  const [statsLoading, setStatsLoading] = useState(true);

  const user = authUser || {};
  const userName = user.name || "Farmer";
  const userId = user.id || user._id;

  // FETCH DASHBOARD STATISTICS
  useEffect(() => {
    const fetchDashboardStats = async () => {
      if (!userId) {
        setStatsLoading(false);
        return;
      }

      try {
        const token = localStorage.getItem("token");

        const response = await axios.get(
          `http://localhost:5000/api/farms/dashboard-stats?userId=${userId}`,
          {
            headers: token
              ? { Authorization: `Bearer ${token}` }
              : {}
          }
        );

        setDashboardStats({
          totalCrops: response.data.totalCrops || 0,
          totalPlans: response.data.totalPlans || 0
        });

      } catch (error) {
        console.error("Dashboard Statistics Error:", error);
      } finally {
        setStatsLoading(false);
      }
    };

    fetchDashboardStats();
  }, [userId]);

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    setAuthUser(null);
    setShowRegister(false);
    setActivePage("Dashboard");
  };

  // LOGIN AND REGISTRATION PAGES
  if (!authUser || !localStorage.getItem("token")) {
    return showRegister ? (
      <Register
        onLogin={() => setShowRegister(false)}
      />
    ) : (
      <Login
        onLogin={(loggedInUser) => {
          setAuthUser(loggedInUser);
          setShowRegister(false);
          setActivePage("Dashboard");
        }}
        onRegister={() => setShowRegister(true)}
      />
    );
  }

  // NAVIGATION
  const navigate = (page) => {
    setActivePage(page);
    setSidebarOpen(false);
  };

  // STAT CARD
  const StatCard = ({ icon: Icon, title, value, detail }) => (
    <div className="stat-card">
      <div className="stat-icon">
        <Icon size={23} />
      </div>

      <p className="stat-title">{title}</p>
      <h2>{value}</h2>
      <p className="stat-detail">{detail}</p>
    </div>
  );

  // FEATURE CARD
  const FeatureCard = ({
    icon: Icon,
    title,
    description,
    page
  }) => (
    <button
      className="feature-card"
      onClick={() => navigate(page)}
    >
      <div className="feature-icon">
        <Icon size={25} />
      </div>

      <h3>{title}</h3>
      <p>{description}</p>

      <span className="feature-link">
        {text("Explore", "ಅನ್ವೇಷಿಸಿ")}
        <ArrowUpRight size={17} />
      </span>
    </button>
  );

  // DASHBOARD
  const Dashboard = () => (
    <div className="dashboard-content">

      <section className="welcome-banner">

        <div className="welcome-content">

          <span className="welcome-label">
            {text(
              "YOUR SMART FARMING PARTNER",
              "ನಿಮ್ಮ ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ಸಹಾಯಕ"
            )}
          </span>

          <h1>
            {text(
              "Every Seed Holds a Promise! 🌱",
              "ಪ್ರತಿಯೊಂದು ಬೀಜದಲ್ಲೂ ಒಂದು ಭರವಸೆ ಇದೆ! 🌱"
            )}
          </h1>

          <p>
            {text(
              "Make smarter farming decisions with AI-powered crop planning, weather intelligence and market insights.",
              "ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆಯ ಬೆಳೆ ಯೋಜನೆ, ಹವಾಮಾನ ಮಾಹಿತಿ ಮತ್ತು ಮಾರುಕಟ್ಟೆ ವಿವರಗಳೊಂದಿಗೆ ಉತ್ತಮ ಕೃಷಿ ನಿರ್ಧಾರಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ."
            )}
          </p>

          <div className="welcome-location">
            <MapPin size={17} />
            {user.location ||
              text("Your farm location", "ನಿಮ್ಮ ಕೃಷಿ ಸ್ಥಳ")}
          </div>

          <button
            className="primary-button"
            onClick={() => navigate("AI Crop Planner")}
          >
            {text("Create Farming Plan", "ಕೃಷಿ ಯೋಜನೆ ರಚಿಸಿ")}
            <ChevronRight size={18} />
          </button>

        </div>

        <div className="welcome-decoration">
          <Sprout size={155} strokeWidth={1.1} />
        </div>

      </section>

      {/* FARM OVERVIEW */}
      <section className="section-block">

        <div className="section-heading">

          <div>
            <h2>
              {text("Your Farm Overview", "ನಿಮ್ಮ ಕೃಷಿಯ ಅವಲೋಕನ")}
            </h2>

            <p>
              {text(
                "Quick insights into your farming activities.",
                "ನಿಮ್ಮ ಕೃಷಿ ಚಟುವಟಿಕೆಗಳ ಸಂಕ್ಷಿಪ್ತ ಮಾಹಿತಿ."
              )}
            </p>
          </div>

          <span className="overview-date">
            <CalendarDays size={16} />
            {text("FarmSaathi Dashboard", "ಫಾರ್ಮ್‌ಸಾಥಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್")}
          </span>

        </div>

        <div className="stats-grid">

          <StatCard
            icon={Sprout}
            title={text("My Crops", "ನನ್ನ ಬೆಳೆಗಳು")}
            value={statsLoading ? "..." : dashboardStats.totalCrops}
            detail={text(
              "Total unique crops in your saved plans",
              "ಉಳಿಸಿದ ಯೋಜನೆಗಳಲ್ಲಿರುವ ಒಟ್ಟು ಬೆಳೆಗಳು"
            )}
          />

          <StatCard
            icon={CloudSun}
            title={text("Weather", "ಹವಾಮಾನ")}
            value={text("Coming soon", "ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿದೆ")}
            detail={text(
              "Weather integration pending",
              "ಹವಾಮಾನ ಮಾಹಿತಿ ಸಂಪರ್ಕ ಬಾಕಿಯಿದೆ"
            )}
          />

          <StatCard
            icon={TrendingUp}
            title={text("Market Prices", "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು")}
            value={text("Coming soon", "ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿದೆ")}
            detail={text(
              "Market updates pending",
              "ಮಾರುಕಟ್ಟೆ ಮಾಹಿತಿ ಬಾಕಿಯಿದೆ"
            )}
          />

          <StatCard
            icon={Droplets}
            title={text("Farm Plans", "ಕೃಷಿ ಯೋಜನೆಗಳು")}
            value={statsLoading ? "..." : dashboardStats.totalPlans}
            detail={text(
              "Total saved farming plans",
              "ಉಳಿಸಿದ ಒಟ್ಟು ಕೃಷಿ ಯೋಜನೆಗಳು"
            )}
          />

        </div>

        <button
          className="primary-button"
          onClick={() => navigate("My Farming Plans")}
        >
          {text(
            "View My Farming Plans",
            "ನನ್ನ ಕೃಷಿ ಯೋಜನೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ"
          )}
          <ChevronRight size={18} />
        </button>

      </section>

      {/* FARM SERVICES */}
      <section className="section-block">

        <div className="section-heading">
          <div>
            <h2>
              {text("Explore FarmSaathi", "ಫಾರ್ಮ್‌ಸಾಥಿಯನ್ನು ಅನ್ವೇಷಿಸಿ")}
            </h2>

            <p>
              {text(
                "Smart tools to help you manage your farm better.",
                "ನಿಮ್ಮ ಕೃಷಿಯನ್ನು ಉತ್ತಮವಾಗಿ ನಿರ್ವಹಿಸಲು ಸ್ಮಾರ್ಟ್ ಉಪಕರಣಗಳು."
              )}
            </p>
          </div>
        </div>

        <div className="features-grid">

          <FeatureCard
            icon={Sprout}
            title={text("AI Crop Planner", "AI ಬೆಳೆ ಯೋಜಕ")}
            description={text(
              "Generate personalised crop plans using your soil, land and farming details.",
              "ನಿಮ್ಮ ಮಣ್ಣು, ಭೂಮಿ ಮತ್ತು ಕೃಷಿ ವಿವರಗಳನ್ನು ಬಳಸಿ ವೈಯಕ್ತಿಕ ಬೆಳೆ ಯೋಜನೆಗಳನ್ನು ರಚಿಸಿ."
            )}
            page="AI Crop Planner"
          />

          <FeatureCard
            icon={ClipboardList}
            title={text("My Farming Plans", "ನನ್ನ ಕೃಷಿ ಯೋಜನೆಗಳು")}
            description={text(
              "View, manage and access your previously generated AI farming plans.",
              "ನೀವು ಹಿಂದೆ ರಚಿಸಿದ AI ಕೃಷಿ ಯೋಜನೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ ಮತ್ತು ನಿರ್ವಹಿಸಿ."
            )}
            page="My Farming Plans"
          />

          <FeatureCard
            icon={CloudSun}
            title={text("Weather Intelligence", "ಹವಾಮಾನ ಮಾಹಿತಿ")}
            description={text(
              "Get weather information and farming-related alerts.",
              "ಹವಾಮಾನ ಮಾಹಿತಿ ಮತ್ತು ಕೃಷಿಗೆ ಸಂಬಂಧಿಸಿದ ಎಚ್ಚರಿಕೆಗಳನ್ನು ಪಡೆಯಿರಿ."
            )}
            page="Weather"
          />

          <FeatureCard
            icon={ShoppingBasket}
            title={text("Market Prices", "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು")}
            description={text(
              "Explore agricultural market prices and selling opportunities.",
              "ಕೃಷಿ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು ಮತ್ತು ಮಾರಾಟದ ಅವಕಾಶಗಳನ್ನು ತಿಳಿಯಿರಿ."
            )}
            page="Market Prices"
          />

          <FeatureCard
            icon={Droplets}
            title={text("Irrigation Guidance", "ನೀರಾವರಿ ಮಾರ್ಗದರ್ಶನ")}
            description={text(
              "Explore water-management recommendations for your crops.",
              "ನಿಮ್ಮ ಬೆಳೆಗಳಿಗೆ ನೀರಿನ ನಿರ್ವಹಣೆಯ ಸಲಹೆಗಳನ್ನು ತಿಳಿಯಿರಿ."
            )}
            page="AI Crop Planner"
          />

          <FeatureCard
            icon={Bot}
            title={text("AI Farming Assistant", "AI ಕೃಷಿ ಸಹಾಯಕ")}
            description={text(
              "Get intelligent answers to your farming questions.",
              "ನಿಮ್ಮ ಕೃಷಿ ಪ್ರಶ್ನೆಗಳಿಗೆ ಬುದ್ಧಿವಂತ ಉತ್ತರಗಳನ್ನು ಪಡೆಯಿರಿ."
            )}
            page="AI Assistant"
          />

          <FeatureCard
            icon={Leaf}
            title={text("Disease Detection", "ಬೆಳೆ ರೋಗ ಪತ್ತೆ")}
            description={text(
              "Upload a crop leaf image and get AI-powered disease analysis.",
              "ಬೆಳೆಯ ಎಲೆಯ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ AI ಮೂಲಕ ರೋಗದ ವಿಶ್ಲೇಷಣೆ ಪಡೆಯಿರಿ."
            )}
            page="Disease Detection"
          />

          <FeatureCard
            icon={User}
            title={text("Farm Profile", "ಕೃಷಿ ಪ್ರೊಫೈಲ್")}
            description={text(
              "Manage your farm information and agricultural details.",
              "ನಿಮ್ಮ ಕೃಷಿ ಮಾಹಿತಿ ಮತ್ತು ವಿವರಗಳನ್ನು ನಿರ್ವಹಿಸಿ."
            )}
            page="Farm Profile"
          />

        </div>

      </section>

      {/* BOTTOM INFORMATION */}
      <section className="tip-banner">

        <div className="tip-icon">
          <Leaf size={28} />
        </div>

        <div>
          <h3>
            {text(
              "Better Decisions. Better Harvests.",
              "ಉತ್ತಮ ನಿರ್ಧಾರಗಳು. ಉತ್ತಮ ಫಸಲುಗಳು."
            )}
          </h3>

          <p>
            {text(
              "FarmSaathi brings AI-powered farming guidance closer to small farmers, helping them plan and manage their farms.",
              "ಫಾರ್ಮ್‌ಸಾಥಿ ಸಣ್ಣ ರೈತರಿಗೆ AI ಆಧಾರಿತ ಕೃಷಿ ಮಾರ್ಗದರ್ಶನವನ್ನು ಒದಗಿಸಿ, ಅವರ ಕೃಷಿಯನ್ನು ಯೋಜಿಸಲು ಮತ್ತು ನಿರ್ವಹಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ."
            )}
          </p>
        </div>

      </section>

    </div>
  );

  // PAGE ROUTING
  const renderPage = () => {
    switch (activePage) {

      case "Disease Detection":
        return <DiseaseDetection />;

      case "Dashboard":
        return <Dashboard />;

      case "AI Crop Planner":
        return <CropPlanner />;

      case "My Farming Plans":
        return <MyPlans />;

      case "Weather":
        return <Weather />;

      case "Market Prices":
        return <MarketPrices />;

      case "AI Assistant":
        return <AIAssistant />;

      case "Farm Profile":
        return <FarmProfile />;

      default:
        return <Dashboard />;
    }
  };

  // MAIN APP
  return (
    <div className="farm-app">

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >

        <div className="brand">

          <div className="brand-icon">
            <Leaf size={27} />
          </div>

          <div>
            <h2>FarmSaathi</h2>
            <p>
              {text(
                "Smart Farming Platform",
                "ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ವೇದಿಕೆ"
              )}
            </p>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={22} />
          </button>

        </div>

        <div className="nav-label">
          {text("MENU", "ಮೆನು")}
        </div>

        {/* NAVIGATION ITEMS */}
        <nav className="sidebar-nav">

          {navigation.map((item) => {

            const Icon = item.icon;
            const selected = activePage === item.name;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  selected ? "nav-active" : ""
                }`}
                onClick={() => navigate(item.name)}
              >

                <Icon size={20} />

                <span>
                  {translatedPage(item.name)}
                </span>

                {selected && (
                  <ChevronRight
                    size={17}
                    className="nav-arrow"
                  />
                )}

              </button>
            );

          })}

        </nav>

        {/* USER PROFILE */}
        <div className="sidebar-bottom">

          <div className="user-card">

            <div className="avatar">
              <User size={22} />
            </div>

            <div className="user-info">
              <strong>{userName}</strong>
              <span>
                {text("Farmer Account", "ರೈತ ಖಾತೆ")}
              </span>
            </div>

          </div>

          <button
            className="logout-button"
            onClick={logout}
          >
            <LogOut size={19} />
            {text("Logout", "ಲಾಗ್‌ಔಟ್")}
          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}
      <div className="main-area">

        {/* TOP HEADER */}
        <header className="topbar">

          <div className="topbar-left">

            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>

            <div>
              <h2>{translatedPage(activePage)}</h2>

              <p>
                FarmSaathi / {translatedPage(activePage)}
              </p>
            </div>

          </div>

          <div className="topbar-right">

            <div className="language-switcher">

              <button
                className={language === "en" ? "language-active" : ""}
                onClick={() => changeLanguage("en")}
              >
                English
              </button>

              <button
                className={language === "kn" ? "language-active" : ""}
                onClick={() => changeLanguage("kn")}
              >
                ಕನ್ನಡ
              </button>

            </div>

            <span className="topbar-greeting">
              {text("Welcome", "ಸ್ವಾಗತ")}, {userName}
            </span>

            <button
              className="notification-button"
              aria-label={text("Notifications", "ಅಧಿಸೂಚನೆಗಳು")}
            >
              <Bell size={21} />
              <span />
            </button>

          </div>

        </header>

        {/* PAGE CONTENT */}
        <main className="page-container">
          {renderPage()}
        </main>

        {/* FOOTER */}
        <footer className="app-footer">
          {text(
            "© 2026 FarmSaathi · Smart Farming for a Better Tomorrow",
            "© 2026 ಫಾರ್ಮ್‌ಸಾಥಿ · ಉತ್ತಮ ಭವಿಷ್ಯಕ್ಕಾಗಿ ಸ್ಮಾರ್ಟ್ ಕೃಷಿ"
          )}
        </footer>

      </div>

    </div>
  );
}

export default App;