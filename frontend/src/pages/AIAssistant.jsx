import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import {
  Bot,
  Send,
  User,
  Sprout,
  Loader2,
  Trash2,
  MessageCircle,
  Leaf
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";

import API_URL from "../api";

const API = `${API_URL}/api/ai`;
function AIAssistant() {
  const { language } = useLanguage();
  const isKannada = language === "kn";

  const text = (english, kannada) =>
    isKannada ? kannada : english;

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: isKannada
        ? "ನಮಸ್ಕಾರ! 🌱 ನಾನು ಫಾರ್ಮ್‌ಸಾಥಿ AI ಕೃಷಿ ಸಹಾಯಕ. ಬೆಳೆಗಳು, ಮಣ್ಣು, ಗೊಬ್ಬರ, ನೀರಾವರಿ ಮತ್ತು ಕೃಷಿಗೆ ಸಂಬಂಧಿಸಿದ ಯಾವುದೇ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ. ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?"
        : "Hello! 🌱 I am FarmSaathi AI Farming Assistant. Ask me anything about crops, soil, fertilizers, irrigation and farming. How can I help you today?"
    }
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  // SEND MESSAGE TO GEMINI

  const sendMessage = async (e) => {
    e?.preventDefault();

    const userMessage = message.trim();

    if (!userMessage || loading) return;

    const previousMessages = messages.filter(
      (item) => item.role === "user" || item.role === "assistant"
    );

    const updatedMessages = [
      ...previousMessages,
      {
        role: "user",
        text: userMessage
      }
    ];

    setMessages(updatedMessages);
    setMessage("");
    setLoading(true);

    try {
      const response = await axios.post(`${API}/chat`, {
        message: userMessage,
        language: language,
        history: previousMessages
      });

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: response.data.answer
        }
      ]);

    } catch (error) {
      console.error("AI Assistant Error:", error);

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: text(
            "Sorry, I couldn't generate an answer. Please check your connection and try again.",
            "ಕ್ಷಮಿಸಿ, ಉತ್ತರವನ್ನು ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಸಂಪರ್ಕವನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
          ),
          error: true
        }
      ]);

    } finally {
      setLoading(false);
    }
  };

  // CLEAR CHAT

  const clearChat = () => {
    setMessages([
      {
        role: "assistant",
        text: text(
          "Hello! 🌱 I am FarmSaathi AI Farming Assistant. How can I help you today?",
          "ನಮಸ್ಕಾರ! 🌱 ನಾನು ಫಾರ್ಮ್‌ಸಾಥಿ AI ಕೃಷಿ ಸಹಾಯಕ. ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?"
        )
      }
    ]);
  };

  const suggestions = [
    {
      english: "Which crop is suitable for my soil?",
      kannada: "ನನ್ನ ಮಣ್ಣಿಗೆ ಯಾವ ಬೆಳೆ ಸೂಕ್ತವಾಗಿದೆ?"
    },
    {
      english: "How can I improve soil fertility?",
      kannada: "ಮಣ್ಣಿನ ಫಲವತ್ತತೆಯನ್ನು ಹೇಗೆ ಹೆಚ್ಚಿಸಬಹುದು?"
    },
    {
      english: "Explain organic fertilizers.",
      kannada: "ಸಾವಯವ ಗೊಬ್ಬರಗಳ ಬಗ್ಗೆ ವಿವರಿಸಿ."
    },
    {
      english: "How often should I water my crops?",
      kannada: "ಬೆಳೆಗಳಿಗೆ ಎಷ್ಟು ಬಾರಿ ನೀರು ಹಾಕಬೇಕು?"
    }
  ];

  return (
    <div className="mx-auto max-w-5xl">

      {/* HEADER */}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-green-100 p-3 text-green-800">
            <Bot size={30} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-green-900">
              {text("AI Farming Assistant", "AI ಕೃಷಿ ಸಹಾಯಕ")}
            </h1>

            <p className="text-sm text-gray-500">
              {text(
                "Your intelligent farming companion",
                "ನಿಮ್ಮ ಬುದ್ಧಿವಂತ ಕೃಷಿ ಸಹಾಯಕ"
              )}
            </p>
          </div>

        </div>

        <button
          onClick={clearChat}
          className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
        >
          <Trash2 size={17} />
          {text("Clear Chat", "ಚಾಟ್ ಅಳಿಸಿ")}
        </button>

      </div>

      {/* CHAT WINDOW */}

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

        {/* CHAT HEADER */}

        <div className="flex items-center gap-3 bg-green-800 p-4 text-white">

          <div className="rounded-full bg-white/20 p-2">
            <Sprout size={24} />
          </div>

          <div>
            <h2 className="font-bold">
              FarmSaathi AI
            </h2>

            <p className="text-xs text-green-100">
              {text("Online • Ready to help", "ಆನ್‌ಲೈನ್ • ಸಹಾಯಕ್ಕೆ ಸಿದ್ಧ")}
            </p>
          </div>

          <div className="ml-auto flex items-center gap-2 text-sm">
            <span className="h-2 w-2 rounded-full bg-green-300"></span>
            Gemini AI
          </div>

        </div>

        {/* MESSAGES */}

        <div className="h-[430px] space-y-5 overflow-y-auto bg-gray-50 p-5">

          {messages.map((item, index) => (

            <div
              key={index}
              className={`flex gap-3 ${
                item.role === "user"
                  ? "justify-end"
                  : "justify-start"
              }`}
            >

              {item.role === "assistant" && (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-800">
                  <Bot size={21} />
                </div>
              )}

              <div
                className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-7 ${
                  item.role === "user"
                    ? "rounded-br-sm bg-green-700 text-white"
                    : item.error
                    ? "rounded-bl-sm bg-red-50 text-red-700"
                    : "rounded-bl-sm border border-gray-100 bg-white text-gray-800 shadow-sm"
                }`}
              >
                {item.text}
              </div>

              {item.role === "user" && (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                  <User size={20} />
                </div>
              )}

            </div>

          ))}

          {/* LOADING */}

          {loading && (
            <div className="flex items-center gap-3">

              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100 text-green-800">
                <Bot size={21} />
              </div>

              <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm text-gray-500 shadow-sm">
                <Loader2 size={17} className="animate-spin" />

                {text(
                  "FarmSaathi AI is thinking...",
                  "ಫಾರ್ಮ್‌ಸಾಥಿ AI ಯೋಚಿಸುತ್ತಿದೆ..."
                )}
              </div>

            </div>
          )}

          <div ref={messagesEndRef} />

        </div>

        {/* SUGGESTIONS */}

        {messages.length <= 1 && (

          <div className="border-t border-gray-100 bg-white p-4">

            <p className="mb-3 text-sm font-semibold text-gray-600">
              {text("Try asking:", "ಈ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ:")}
            </p>

            <div className="flex flex-wrap gap-2">

              {suggestions.map((item, index) => (
                <button
                  key={index}
                  onClick={() =>
                    setMessage(
                      isKannada ? item.kannada : item.english
                    )
                  }
                  className="rounded-full border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-800 transition hover:bg-green-100"
                >
                  {isKannada ? item.kannada : item.english}
                </button>
              ))}

            </div>

          </div>
        )}

        {/* INPUT */}

        <form
          onSubmit={sendMessage}
          className="flex items-center gap-3 border-t border-gray-200 bg-white p-4"
        >

          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={text(
              "Ask anything about farming...",
              "ಕೃಷಿಯ ಬಗ್ಗೆ ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ..."
            )}
            disabled={loading}
            className="min-w-0 flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
          />

          <button
            type="submit"
            disabled={!message.trim() || loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send size={18} />

            <span className="hidden sm:inline">
              {text("Send", "ಕಳುಹಿಸಿ")}
            </span>
          </button>

        </form>

      </div>

      {/* FOOTER NOTE */}

      <div className="mt-4 flex items-start gap-2 rounded-xl bg-green-50 p-4 text-sm text-green-800">

        <Leaf size={20} className="mt-0.5 shrink-0" />

        <p>
          {text(
            "AI-generated farming suggestions are for guidance. Verify important agricultural decisions with local agricultural experts.",
            "AI ರಚಿಸಿದ ಕೃಷಿ ಸಲಹೆಗಳು ಮಾರ್ಗದರ್ಶನಕ್ಕಾಗಿ ಮಾತ್ರ. ಪ್ರಮುಖ ಕೃಷಿ ನಿರ್ಧಾರಗಳನ್ನು ಸ್ಥಳೀಯ ಕೃಷಿ ತಜ್ಞರೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ."
          )}
        </p>

      </div>

    </div>
  );
}

export default AIAssistant;