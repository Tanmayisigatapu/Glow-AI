import React, { useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import ChatBox from "../components/ChatBox";
import ProductCard from "../components/ProductCard";
import TryOn from "../components/TryOn";
import products from "../data/products";
import { recommendProducts } from "../services/groqService";

const skinTypeOptions = ["oily", "dry", "combination", "normal", "sensitive"];
const skinToneOptions = ["fair", "light", "medium", "tan", "deep"];
const tabs = [
  { id: "assistant", label: "Assistant" },
  { id: "products", label: "Products" },
  { id: "tryon", label: "Live Try-On" },
];

export default function Home() {
  const [profile, setProfile] = useState({
    skinType: "combination",
    skinTone: "medium",
    preference: "natural everyday look",
  });
  const [activeTab, setActiveTab] = useState("assistant");

  const suggestedProducts = useMemo(() => {
    return recommendProducts(products, profile, profile.preference).slice(0, 8);
  }, [profile]);

  const [chatProducts, setChatProducts] = useState(suggestedProducts);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_15%_10%,#ffe9e3_0,#fff8f5_35%,#fff_70%)] text-stone-800">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
        <section className="grid gap-8 rounded-3xl border border-rose-100 bg-white/80 p-6 shadow-[0_20px_60px_rgba(224,151,143,0.14)] backdrop-blur md:grid-cols-[1.2fr_1fr] md:p-10">
          <div className="animate-fade-in-up">
            <p className="text-sm uppercase tracking-[0.22em] text-rose-400">INT428 AI Essentials</p>
            <h1 className="mt-3 font-display text-4xl leading-tight text-stone-900 sm:text-5xl">
              GlowAI: AI Makeup Recommender and Virtual Try-On Assistant
            </h1>
            <p className="mt-4 max-w-2xl text-base text-stone-600 sm:text-lg">
              Ask beauty questions in natural language, receive tailored recommendations, and preview lipstick tints with a lightweight try-on simulation.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm">
              <span className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-rose-700">Groq AI Chat</span>
              <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-amber-700">Skin-aware Suggestions</span>
              <span className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-stone-700">Live Camera Try-On</span>
            </div>
          </div>

          <div className="animate-fade-in-up-delayed rounded-2xl border border-rose-100 bg-gradient-to-br from-rose-50 to-orange-50 p-5">
            <h2 className="font-display text-2xl text-stone-900">Personalize Recommendations</h2>
            <p className="mt-2 text-sm text-stone-600">Set your profile to improve chat and product relevance.</p>
            <div className="mt-5 grid gap-4">
              <label className="text-sm font-medium text-stone-700">
                Skin Type
                <select
                  className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3 py-2 text-stone-700 outline-none ring-0 transition focus:border-rose-300"
                  value={profile.skinType}
                  onChange={(e) => setProfile((prev) => ({ ...prev, skinType: e.target.value }))}
                >
                  {skinTypeOptions.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-sm font-medium text-stone-700">
                Skin Tone
                <select
                  className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3 py-2 text-stone-700 outline-none transition focus:border-rose-300"
                  value={profile.skinTone}
                  onChange={(e) => setProfile((prev) => ({ ...prev, skinTone: e.target.value }))}
                >
                  {skinToneOptions.map((tone) => (
                    <option key={tone} value={tone}>
                      {tone}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-sm font-medium text-stone-700">
                Preference
                <input
                  className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3 py-2 text-stone-700 outline-none transition focus:border-rose-300"
                  value={profile.preference}
                  onChange={(e) => setProfile((prev) => ({ ...prev, preference: e.target.value }))}
                  placeholder="e.g. party glam, nude office look"
                />
              </label>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="inline-flex rounded-2xl border border-rose-100 bg-white p-1 shadow-sm">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                  activeTab === tab.id
                    ? "bg-rose-500 text-white shadow"
                    : "text-stone-600 hover:bg-rose-50 hover:text-rose-600"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </section>

        {activeTab === "assistant" && (
          <section className="mt-6 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
            <ChatBox profile={profile} onRecommendations={setChatProducts} products={products} />

            <div className="rounded-3xl border border-rose-100 bg-white p-5 shadow-[0_15px_40px_rgba(224,151,143,0.12)]">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl text-stone-900">Recommended Products</h2>
                <span className="text-xs uppercase tracking-[0.16em] text-rose-400">AI Curated</span>
              </div>
              <p className="mt-1 text-sm text-stone-600">Based on profile and recent chat intent.</p>

              <div className="mt-4 grid max-h-[38rem] gap-4 overflow-auto pr-1">
                {(chatProducts.length ? chatProducts : suggestedProducts).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        )}

        {activeTab === "products" && (
          <section className="mt-6 rounded-3xl border border-rose-100 bg-white p-5 shadow-[0_15px_40px_rgba(224,151,143,0.12)]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl text-stone-900">Product Library</h2>
              <span className="text-xs uppercase tracking-[0.16em] text-rose-400">Browse</span>
            </div>
            <p className="mt-1 text-sm text-stone-600">Products prioritized using your selected skin profile.</p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {suggestedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {activeTab === "tryon" && (
          <section className="mt-6">
            <TryOn />
          </section>
        )}
      </main>
    </div>
  );
}
