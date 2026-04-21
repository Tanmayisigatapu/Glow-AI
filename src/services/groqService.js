const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

function createError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

function buildSystemPrompt(profile) {
  return [
    "You are GlowAI, a senior beauty consultant AI specialized in makeup recommendations.",
    "Stay strictly in makeup and cosmetic advice.",
    "Use the user's profile when available.",
    "Return concise output in this exact structure:",
    "Skin Analysis: ...",
    "Product Suggestions:",
    "1) ...",
    "2) ...",
    "3) ...",
    "Why This Works: ...",
    `User skin type: ${profile.skinType || "unknown"}`,
    `User skin tone: ${profile.skinTone || "unknown"}`,
    `User preference: ${profile.preference || "not provided"}`,
  ].join("\n");
}

async function callGroq(messages, retryCount = 1) {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  if (!apiKey) {
    throw createError("MISSING_API_KEY", "Groq API key is missing.");
  }

  try {
    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        temperature: 0.6,
        top_p: 0.9,
        max_tokens: 500,
        messages,
      }),
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      const message = payload?.error?.message || `Groq request failed with status ${response.status}`;

      if ((response.status === 429 || response.status >= 500) && retryCount > 0) {
        await new Promise((resolve) => setTimeout(resolve, 700));
        return callGroq(messages, retryCount - 1);
      }

      throw createError("API_ERROR", message);
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) {
      throw createError("API_ERROR", "Empty response from AI model.");
    }

    return text;
  } catch (error) {
    if (error.code) {
      throw error;
    }

    if (retryCount > 0) {
      await new Promise((resolve) => setTimeout(resolve, 700));
      return callGroq(messages, retryCount - 1);
    }

    throw createError("NETWORK_ERROR", "Network request failed while calling Groq.");
  }
}

export async function requestMakeupAdvice({ profile, userInput, conversation }) {
  const cleanedInput = (userInput || "").trim();
  if (!cleanedInput) {
    throw createError("EMPTY_INPUT", "Please provide a makeup-related query.");
  }

  const messages = [
    {
      role: "system",
      content: buildSystemPrompt(profile || {}),
    },
    ...(conversation || []).slice(-6),
    {
      role: "user",
      content: cleanedInput,
    },
  ];

  return callGroq(messages, 1);
}

function categoryFromQuery(query) {
  const normalized = query.toLowerCase();
  if (normalized.includes("foundation")) return "Foundation";
  if (normalized.includes("lip") || normalized.includes("lipstick")) return "Lipstick";
  if (normalized.includes("concealer")) return "Concealer";
  if (normalized.includes("eye") || normalized.includes("shadow")) return "Eyeshadow";
  return "";
}

export function recommendProducts(products, profile, query) {
  const desiredCategory = categoryFromQuery(query || "");
  const skinType = (profile?.skinType || "").toLowerCase();
  const skinTone = (profile?.skinTone || "").toLowerCase();

  const scored = products.map((product) => {
    let score = 0;

    if (desiredCategory && product.category === desiredCategory) {
      score += 5;
    }

    if (product.skinTypes.some((type) => type.toLowerCase() === skinType)) {
      score += 3;
    }

    if (product.skinTones.some((tone) => tone.toLowerCase() === skinTone)) {
      score += 3;
    }

    const text = `${product.name} ${product.description}`.toLowerCase();
    if (query && text.includes(query.toLowerCase().split(" ")[0])) {
      score += 1;
    }

    if ((query || "").toLowerCase().includes("party") && text.includes("long-wear")) {
      score += 2;
    }

    if ((query || "").toLowerCase().includes("oily") && text.includes("matte")) {
      score += 2;
    }

    if ((query || "").toLowerCase().includes("dry") && text.includes("hydrat")) {
      score += 2;
    }

    return { ...product, score };
  });

  return scored.sort((a, b) => b.score - a.score).map(({ score, ...product }) => product);
}
