import React, { useMemo, useState } from "react";
import { requestMakeupAdvice, recommendProducts } from "../services/groqService";

const starterPrompts = [
  "Suggest makeup for oily skin",
  "Best lipstick for fair skin",
  "Makeup for party look",
  "How do I make my base last in humidity?",
];

export default function ChatBox({ profile, onRecommendations, products }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi, I am GlowAI. Share your skin concerns, event, or style goals and I will recommend products plus quick application guidance.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastPrompt, setLastPrompt] = useState("");

  const hasApiKey = Boolean(import.meta.env.VITE_GROQ_API_KEY);

  const chatHistory = useMemo(() => {
    return messages
      .filter((item) => item.role === "user" || item.role === "assistant")
      .map((item) => ({ role: item.role, content: item.content }));
  }, [messages]);

  const pushRecommendations = (query) => {
    const rec = recommendProducts(products, profile, query).slice(0, 6);
    onRecommendations(rec);
  };

  const sendPrompt = async (customPrompt) => {
    const text = (customPrompt ?? input).trim();
    if (!text || isLoading) {
      if (!text) {
        setError("Please type a question before sending.");
      }
      return;
    }

    setError("");
    setLastPrompt(text);

    const nextMessages = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setIsLoading(true);

    try {
      const reply = await requestMakeupAdvice({
        profile,
        userInput: text,
        conversation: chatHistory,
      });

      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
      pushRecommendations(text);
    } catch (err) {
      const fallback =
        err.code === "MISSING_API_KEY"
          ? "Missing API key. Add VITE_GROQ_API_KEY in your .env file and restart the app."
          : err.code === "NETWORK_ERROR"
            ? "Network issue detected. Please check internet and retry."
            : "The AI service is temporarily unavailable. Try again in a few seconds.";

      setError(fallback);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I could not generate a full AI response right now, but I still updated product picks based on your query.",
        },
      ]);
      pushRecommendations(text);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-rose-100 bg-white p-5 shadow-[0_15px_40px_rgba(224,151,143,0.12)]">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl text-stone-900">Beauty Chat Assistant</h2>
        <span className="text-xs uppercase tracking-[0.16em] text-rose-400">Groq</span>
      </div>

      {!hasApiKey && (
        <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          API key missing. Create a .env file with VITE_GROQ_API_KEY.
        </div>
      )}

      <div className="mt-4 h-[24rem] space-y-3 overflow-auto rounded-2xl border border-rose-100 bg-rose-50/40 p-4">
        {messages.map((item, idx) => (
          <div key={`${item.role}-${idx}`} className={`flex ${item.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                item.role === "user"
                  ? "bg-rose-500 text-white"
                  : "border border-rose-100 bg-white text-stone-700"
              }`}
            >
              {item.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="rounded-2xl border border-rose-100 bg-white px-4 py-3 text-sm text-stone-600">
              Thinking...
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {starterPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs text-rose-700 transition hover:bg-rose-100"
            onClick={() => setInput(prompt)}
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="mt-4 flex gap-2">
        <input
          className="w-full rounded-xl border border-rose-200 bg-white px-3 py-3 text-sm text-stone-700 outline-none transition focus:border-rose-300"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              sendPrompt();
            }
          }}
          placeholder="Ask: best foundation for oily skin under 1000"
          disabled={isLoading}
        />
        <button
          type="button"
          className="rounded-xl bg-rose-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-70"
          onClick={() => sendPrompt()}
          disabled={isLoading}
        >
          Send
        </button>
      </div>

      {error && (
        <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          <p>{error}</p>
          {lastPrompt && (
            <button
              type="button"
              className="mt-2 rounded-lg border border-rose-300 bg-white px-3 py-1 text-xs text-rose-700"
              onClick={() => sendPrompt(lastPrompt)}
            >
              Retry Last Prompt
            </button>
          )}
        </div>
      )}
    </div>
  );
}
