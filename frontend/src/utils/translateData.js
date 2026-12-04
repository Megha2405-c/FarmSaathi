const kannadaDictionary = {
  // Crops
  "Dry Chillies": "ಒಣ ಮೆಣಸಿನಕಾಯಿ",
  "Chillies": "ಮೆಣಸಿನಕಾಯಿ",
  "Coconut": "ತೆಂಗಿನಕಾಯಿ",
  "Turmeric": "ಅರಿಶಿನ",
  "Coriander seed": "ಕೊತ್ತಂಬರಿ ಬೀಜ",
  "Ground Nut Seed": "ಕಡಲೆಕಾಯಿ ಬೀಜ",
  "Groundnut": "ಕಡಲೆಕಾಯಿ",
  "Rice": "ಭತ್ತ",
  "Paddy": "ಭತ್ತ",
  "Tomato": "ಟೊಮೇಟೊ",
  "Onion": "ಈರುಳ್ಳಿ",
  "Potato": "ಆಲೂಗಡ್ಡೆ",
  "Apple": "ಸೇಬು",
  "Banana": "ಬಾಳೆಹಣ್ಣು",
  "Maize": "ಮೆಕ್ಕೆಜೋಳ",
  "Arecanut": "ಅಡಿಕೆ",
  "Pepper": "ಮೆಣಸು",
  "Cardamom": "ಏಲಕ್ಕಿ",
  "Ginger": "ಶುಂಠಿ",
  "Garlic": "ಬೆಳ್ಳುಳ್ಳಿ",
  "Beans": "ಬೀನ್ಸ್",
  "Green Gram": "ಹೆಸರುಕಾಳು",
  "Black Gram": "ಉದ್ದಿನಕಾಳು",

  // Varieties
  "Small": "ಸಣ್ಣ",
  "Large": "ದೊಡ್ಡ",
  "Medium": "ಮಧ್ಯಮ",
  "Turmeric Stick": "ಅರಿಶಿನ ಗೆಡ್ಡೆ",
  "Coriander Seed": "ಕೊತ್ತಂಬರಿ ಬೀಜ",
  "Arhar Dal(Tur)": "ತೊಗರಿ ಬೇಳೆ",
  "Ground Nut": "ಕಡಲೆಕಾಯಿ",

  // Karnataka districts
  "Bengaluru": "ಬೆಂಗಳೂರು",
  "Bangalore": "ಬೆಂಗಳೂರು",
  "Mysuru": "ಮೈಸೂರು",
  "Mysore": "ಮೈಸೂರು",
  "Mangaluru": "ಮಂಗಳೂರು",
  "Dakshina Kannada": "ದಕ್ಷಿಣ ಕನ್ನಡ",
  "Udupi": "ಉಡುಪಿ",
  "Uttara Kannada": "ಉತ್ತರ ಕನ್ನಡ",
  "Shivamogga": "ಶಿವಮೊಗ್ಗ",
  "Hassan": "ಹಾಸನ",
  "Kodagu": "ಕೊಡಗು",
  "Chikkamagaluru": "ಚಿಕ್ಕಮಗಳೂರು",
  "Tumakuru": "ತುಮಕೂರು",
  "Mandya": "ಮಂಡ್ಯ",
  "Puttur": "ಪುತ್ತೂರು",
  "Bantwal": "ಬಂಟ್ವಾಳ",
  "Belagavi": "ಬೆಳಗಾವಿ",
  "Dharwad": "ಧಾರವಾಡ",
  "Ballari": "ಬಳ್ಳಾರಿ",
  "Vijayapura": "ವಿಜಯಪುರ",

  // Market names
  "Bengaluru APMC": "ಬೆಂಗಳೂರು ಎಪಿಎಂಸಿ",
  "Binny Mill (FF&V) Bengaluru APMC":
    "ಬಿನ್ನಿ ಮಿಲ್ (ಹಣ್ಣು ಮತ್ತು ತರಕಾರಿ) ಬೆಂಗಳೂರು ಎಪಿಎಂಸಿ",

  // General terms
  "India": "ಭಾರತ",
  "Karnataka": "ಕರ್ನಾಟಕ",
  "All": "ಎಲ್ಲಾ",
  "Other": "ಇತರೆ",
  "Standard": "ಸಾಮಾನ್ಯ"
};

// ======================================
// TRANSLATE DYNAMIC DATA FOR DISPLAY
// ======================================

export function translateData(value, language = "en") {
  if (value === null || value === undefined) {
    return value;
  }

  if (language !== "kn") {
    return value;
  }

  if (typeof value !== "string") {
    return value;
  }

  const trimmedValue = value.trim();

  if (kannadaDictionary[trimmedValue]) {
    return kannadaDictionary[trimmedValue];
  }

  return trimmedValue.replace(
    /Dry Chillies|Coriander seed|Ground Nut Seed|Bengaluru APMC|Bengaluru|Bangalore|Mysuru|Mysore|Mangaluru|Dakshina Kannada|Uttara Kannada|Chikkamagaluru|Shivamogga|Puttur|Bantwal|Coconut|Turmeric|Tomato|Potato|Onion|Apple|Banana|Rice|Paddy|Groundnut|Arecanut|Pepper|Ginger|Garlic|Maize|Cardamom|Karnataka|India/gi,
    (matched) => {
      const key = Object.keys(kannadaDictionary).find(
        (item) => item.toLowerCase() === matched.toLowerCase()
      );

      return key ? kannadaDictionary[key] : matched;
    }
  );
}