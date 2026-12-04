import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";

import {
  Search,
  TrendingUp,
  IndianRupee,
  MapPin,
  Sprout,
  RefreshCw,
  ArrowUpDown,
  Store,
  AlertCircle,
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import "./MarketPrices.css";
import { translateData } from "../utils/translateData";
const API_URL = "https://farmsaathi-5p6w.onrender.com/api/market-prices";

const formatPrice = (price) =>
  `₹${Number(price || 0).toLocaleString("en-IN")}`;

function MarketPrices() {
  const { language } = useLanguage();
  const isKannada = language === "kn";

  const [marketData, setMarketData] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCrop, setSelectedCrop] = useState("All");
  const [selectedDistrict, setSelectedDistrict] = useState("All");
  const [sortOrder, setSortOrder] = useState("high");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  // ======================================
  // TRANSLATIONS
  // ======================================

  const text = {
    tag: isKannada ? "ರೈತರ ಮಾರುಕಟ್ಟೆ" : "FARMER MARKETPLACE",

    heading: isKannada ? "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು" : "Market Prices",

    subtitle: isKannada
      ? "ಕೃಷಿ ಉತ್ಪನ್ನಗಳ ಬೆಲೆಗಳನ್ನು ಹೋಲಿಸಿ ಮತ್ತು ಉತ್ತಮ ಮಾರಾಟದ ಅವಕಾಶಗಳನ್ನು ಕಂಡುಕೊಳ್ಳಿ."
      : "Compare agricultural prices and discover better selling opportunities.",

    liveData: isKannada
      ? "ಲೈವ್ ಮಾರುಕಟ್ಟೆ ಮಾಹಿತಿ · ಕರ್ನಾಟಕ · ಮೂಲ: AGMARKNET"
      : "Live market data · Karnataka · Source: AGMARKNET",

    marketsListed: isKannada ? "ಪಟ್ಟಿಯಲ್ಲಿರುವ ಮಾರುಕಟ್ಟೆಗಳು" : "Markets Listed",

    cropsAvailable: isKannada ? "ಲಭ್ಯವಿರುವ ಬೆಳೆಗಳು" : "Crops Available",

    highestPrice: isKannada ? "ಅತ್ಯಧಿಕ ಮಾದರಿ ಬೆಲೆ" : "Highest Modal Price",

    findPrices: isKannada ? "ಬೆಳೆ ಬೆಲೆಗಳನ್ನು ಹುಡುಕಿ" : "Find Crop Prices",

    searchDescription: isKannada
      ? "ಕರ್ನಾಟಕದ ವಿವಿಧ ಮಾರುಕಟ್ಟೆಗಳ ಬೆಲೆಗಳನ್ನು ಹುಡುಕಿ ಮತ್ತು ಹೋಲಿಕೆ ಮಾಡಿ."
      : "Search and compare prices from different Karnataka markets.",

    searchPlaceholder: isKannada
      ? "ಬೆಳೆ, ಮಾರುಕಟ್ಟೆ ಅಥವಾ ಜಿಲ್ಲೆಯನ್ನು ಹುಡುಕಿ..."
      : "Search crop, market or district...",

    allCrops: isKannada ? "ಎಲ್ಲಾ ಬೆಳೆಗಳು" : "All Crops",

    allDistricts: isKannada ? "ಎಲ್ಲಾ ಜಿಲ್ಲೆಗಳು" : "All Districts",

    highestFirst: isKannada ? "ಅತ್ಯಧಿಕ ಬೆಲೆ ಮೊದಲು" : "Highest First",

    lowestFirst: isKannada ? "ಕಡಿಮೆ ಬೆಲೆ ಮೊದಲು" : "Lowest First",

    refreshing: isKannada ? "ನವೀಕರಿಸಲಾಗುತ್ತಿದೆ..." : "Refreshing...",

    refresh: isKannada ? "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ನವೀಕರಿಸಿ" : "Refresh Market Prices",

    liveComparison: isKannada
      ? "ಲೈವ್ ಬೆಳೆ ಬೆಲೆ ಹೋಲಿಕೆ"
      : "Live Crop Price Comparison",

    priceUnit: isKannada
      ? "ಬೆಲೆಗಳನ್ನು ಪ್ರತಿ ಕ್ವಿಂಟಾಲ್‌ಗೆ (100 ಕೆ.ಜಿ.) ತೋರಿಸಲಾಗಿದೆ."
      : "Prices are displayed per quintal (100 kg).",

    reportedDate: isKannada ? "ವರದಿಯಾದ ಮಾರುಕಟ್ಟೆ ದಿನಾಂಕ" : "Reported market date",

    results: isKannada ? "ಫಲಿತಾಂಶಗಳು" : "Results",

    loading: isKannada
      ? "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ಪಡೆಯಲಾಗುತ್ತಿದೆ"
      : "Fetching Market Prices",

    loadingDescription: isKannada
      ? "ಕರ್ನಾಟಕದ ಮಾರುಕಟ್ಟೆ ಮಾಹಿತಿಯನ್ನು ಪಡೆಯುವವರೆಗೆ ದಯವಿಟ್ಟು ಕಾಯಿರಿ."
      : "Please wait while we retrieve Karnataka mandi data.",

    unable: isKannada
      ? "ಬೆಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ"
      : "Unable to Load Prices",

    tryAgain: isKannada ? "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ" : "Try Again",

    crop: isKannada ? "ಬೆಳೆ" : "Crop",

    market: isKannada ? "ಮಾರುಕಟ್ಟೆ" : "Market",

    district: isKannada ? "ಜಿಲ್ಲೆ" : "District",

    minimumPrice: isKannada ? "ಕನಿಷ್ಠ ಬೆಲೆ" : "Minimum Price",

    maximumPrice: isKannada ? "ಗರಿಷ್ಠ ಬೆಲೆ" : "Maximum Price",

    modalPrice: isKannada ? "ಮಾದರಿ ಬೆಲೆ" : "Modal Price",

    date: isKannada ? "ದಿನಾಂಕ" : "Date",

    standard: isKannada ? "ಸಾಮಾನ್ಯ" : "Standard",

    noRecords: isKannada
      ? "ಯಾವುದೇ ಮಾರುಕಟ್ಟೆ ದಾಖಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ"
      : "No Market Records Found",

    noRecordsDescription: isKannada
      ? "ಬೇರೆ ಬೆಳೆ ಅಥವಾ ಜಿಲ್ಲೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ."
      : "Try selecting another crop or district.",

    clearFilters: isKannada ? "ಫಿಲ್ಟರ್‌ಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ" : "Clear Filters",

    sellingTip: isKannada ? "ಉತ್ತಮ ಮಾರಾಟದ ಸಲಹೆ" : "Smart Selling Tip",

    sellingDescription: isKannada
      ? "ನಿಮ್ಮ ಬೆಳೆಗಳನ್ನು ಮಾರಾಟ ಮಾಡುವ ಮೊದಲು ವಿವಿಧ ಮಾರುಕಟ್ಟೆಗಳ ಮಾದರಿ ಬೆಲೆಗಳನ್ನು ಹೋಲಿಕೆ ಮಾಡಿ. ಮಾರುಕಟ್ಟೆಯನ್ನು ಆಯ್ಕೆಮಾಡುವ ಮೊದಲು ಸಾರಿಗೆ ವೆಚ್ಚ, ಮಾರುಕಟ್ಟೆ ಶುಲ್ಕ ಮತ್ತು ಬೆಳೆಯ ಗುಣಮಟ್ಟವನ್ನು ಪರಿಗಣಿಸಿ."
      : "Compare modal prices across markets before selling your crops. Consider transportation costs, market fees and crop quality before choosing a market.",

    lastFetched: isKannada ? "ಕೊನೆಯದಾಗಿ ಪಡೆದ ಸಮಯ" : "Last fetched",

    notYetFetched: isKannada ? "ಇನ್ನೂ ಪಡೆಯಲಾಗಿಲ್ಲ" : "Not yet fetched",

    notAvailable: isKannada ? "ಲಭ್ಯವಿಲ್ಲ" : "Not available",
  };

  // ======================================
  // FETCH LIVE MARKET PRICES
  // ======================================

  const fetchMarketPrices = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, {
        params: {
          state: "Karnataka",
          limit: 100,
        },
        timeout: 20000,
      });

      if (response.data.success) {
        setMarketData(response.data.data || []);
        setLastUpdated(
          new Date().toLocaleString(
            isKannada ? "kn-IN" : "en-IN"
          )
        );
      } else {
        setError(
          isKannada
            ? "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ."
            : "Unable to retrieve market prices."
        );
      }
    } catch (err) {
      console.error("Market Prices Error:", err);

      setError(
        err.response?.data?.message ||
          (isKannada
            ? "ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಸೇವೆಯೊಂದಿಗೆ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ."
            : "Unable to connect to the market price service.")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarketPrices();
  }, []);

  // ======================================
  // UNIQUE CROPS AND DISTRICTS
  // ======================================

  const uniqueCrops = [
    ...new Set(marketData.map((item) => item.commodity)),
  ].sort();

  const uniqueDistricts = [
    ...new Set(marketData.map((item) => item.district)),
  ].sort();

  // ======================================
  // SEARCH, FILTER AND SORT
  // ======================================

  const filteredData = useMemo(() => {
    let result = marketData.filter((item) => {
      const matchesSearch =
        (item.commodity || "")
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        (item.market || "")
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        (item.district || "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesCrop =
        selectedCrop === "All" ||
        item.commodity === selectedCrop;

      const matchesDistrict =
        selectedDistrict === "All" ||
        item.district === selectedDistrict;

      return matchesSearch && matchesCrop && matchesDistrict;
    });

    result.sort((a, b) =>
      sortOrder === "high"
        ? Number(b.modal_price) - Number(a.modal_price)
        : Number(a.modal_price) - Number(b.modal_price)
    );

    return result;
  }, [
    marketData,
    search,
    selectedCrop,
    selectedDistrict,
    sortOrder,
  ]);

  // ======================================
  // SUMMARY STATISTICS
  // ======================================

  const totalMarkets = new Set(
    marketData.map((item) => item.market)
  ).size;

  const highestPrice =
    filteredData.length > 0
      ? Math.max(
          ...filteredData.map((item) =>
            Number(item.modal_price)
          )
        )
      : 0;

  const reportedDate =
    marketData.length > 0
      ? marketData[0].date
      : text.notAvailable;

  // ======================================
  // PAGE DESIGN
  // ======================================

  return (
    <div className="market-page">

      {/* HEADER */}

      <div className="market-header">
        <div>
          <span className="market-tag">
            <Sprout size={16} />
            {text.tag}
          </span>

          <h1>{text.heading}</h1>

          <p>{text.subtitle}</p>
        </div>

        <div className="market-header-icon">
          <TrendingUp size={38} />
        </div>
      </div>

      {/* LIVE STATUS */}

      <div className="market-demo-notice">
        <span>🟢</span>

        <p>
          {text.liveData}
          {" · "}
          {isKannada
            ? "ಇಂಡಿಯಾ ಮಂಡಿ ಡೇಟಾ API ಮೂಲಕ"
            : "via India mandi data API"}
        </p>
      </div>

      {/* SUMMARY CARDS */}

      <div className="market-summary">

        <div className="market-summary-card">
          <div className="summary-icon green">
            <Store size={22} />
          </div>

          <div>
            <p>{text.marketsListed}</p>
            <h2>{loading ? "..." : totalMarkets}</h2>
          </div>
        </div>

        <div className="market-summary-card">
          <div className="summary-icon blue">
            <Sprout size={22} />
          </div>

          <div>
            <p>{text.cropsAvailable}</p>
            <h2>{loading ? "..." : uniqueCrops.length}</h2>
          </div>
        </div>

        <div className="market-summary-card">
          <div className="summary-icon orange">
            <IndianRupee size={22} />
          </div>

          <div>
            <p>{text.highestPrice}</p>
            <h2>{loading ? "..." : formatPrice(highestPrice)}</h2>
          </div>
        </div>

      </div>

      {/* SEARCH AND FILTERS */}

      <div className="market-filter-card">

        <div className="market-section-heading">
          <h2>{text.findPrices}</h2>

          <p>{text.searchDescription}</p>
        </div>

        <div className="market-filters">

          <div className="market-search">
            <Search size={19} />

            <input
              type="text"
              placeholder={text.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
          >
            <option value="All">{text.allCrops}</option>

            {uniqueCrops.map((crop) => (
              
              <option key={crop} value={crop}>
  {translateData(crop, language)}
</option>
            ))}
          </select>

          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
          >
            <option value="All">{text.allDistricts}</option>

            {uniqueDistricts.map((district) => (
              <option key={district} value={district}>
  {translateData(district, language)}
</option>
            ))}
          </select>

          <button
            className="market-sort-button"
            onClick={() =>
              setSortOrder(
                sortOrder === "high" ? "low" : "high"
              )
            }
          >
            <ArrowUpDown size={17} />

            {sortOrder === "high"
              ? text.highestFirst
              : text.lowestFirst}
          </button>

        </div>

        <button
          className="market-sort-button"
          style={{ marginTop: "15px" }}
          onClick={fetchMarketPrices}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? "market-spinning" : ""}
          />

          {loading ? text.refreshing : text.refresh}
        </button>

      </div>

      {/* MARKET TABLE */}

      <div className="market-table-card">

        <div className="market-table-heading">
          <div>
            <h2>{text.liveComparison}</h2>

            <p>{text.priceUnit}</p>

            <p>
              {text.reportedDate}: {reportedDate}
            </p>
          </div>

          <span className="market-result-count">
            {filteredData.length} {text.results}
          </span>
        </div>

        {/* LOADING */}

        {loading && (
          <div className="market-empty">
            <RefreshCw
              size={30}
              className="market-spinning"
            />

            <h3>{text.loading}</h3>

            <p>{text.loadingDescription}</p>
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="market-empty">
            <AlertCircle size={35} />

            <h3>{text.unable}</h3>

            <p>{error}</p>

            <button onClick={fetchMarketPrices}>
              {text.tryAgain}
            </button>
          </div>
        )}

        {/* PRICE TABLE */}

        {!loading && !error && filteredData.length > 0 && (
          <div className="market-table-wrapper">

            <table className="market-table">

              <thead>
                <tr>
                  <th>{text.crop}</th>
                  <th>{text.market}</th>
                  <th>{text.district}</th>
                  <th>{text.minimumPrice}</th>
                  <th>{text.maximumPrice}</th>
                  <th>{text.modalPrice}</th>
                  <th>{text.date}</th>
                </tr>
              </thead>

              <tbody>

                {filteredData.map((item, index) => (
                  <tr
                    key={`${item.commodity}-${item.market}-${index}`}
                  >
                    <td>
                      <div className="market-crop-name">

                        <span className="crop-icon">
                          <Sprout size={19} />
                        </span>

                        <div>
                         <strong>
  {translateData(item.commodity, language)}
</strong>
<small>
  {translateData(item.variety || text.standard, language)}
</small>
                          
                        </div>

                      </div>
                    </td>

                    <td>
                      <div className="market-location">
                        <MapPin size={15} />
                       <span>
  {translateData(item.market, language)}
</span>
                      </div>
                    </td>

                  <td>
  {translateData(item.district, language)}
</td>

                    <td>{formatPrice(item.min_price)}</td>

                    <td>{formatPrice(item.max_price)}</td>

                    <td>
                      <strong className="modal-price">
                        {formatPrice(item.modal_price)}
                      </strong>
                    </td>

                    <td>{item.date}</td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

        {/* NO RESULTS */}

        {!loading && !error && filteredData.length === 0 && (
          <div className="market-empty">
            <Search size={35} />

            <h3>{text.noRecords}</h3>

            <p>{text.noRecordsDescription}</p>

            <button
              onClick={() => {
                setSearch("");
                setSelectedCrop("All");
                setSelectedDistrict("All");
              }}
            >
              {text.clearFilters}
            </button>
          </div>
        )}

      </div>

      {/* SMART SELLING TIP */}

      <div className="market-tip">

        <div className="market-tip-icon">
          <IndianRupee size={23} />
        </div>

        <div>
          <h3>{text.sellingTip}</h3>

          <p>{text.sellingDescription}</p>

          <p>
            {text.lastFetched}:{" "}
            {lastUpdated || text.notYetFetched}
          </p>
        </div>

      </div>

    </div>
  );
}

export default MarketPrices;