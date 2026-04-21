# GlowAI - AI Makeup Recommender and Virtual Try-On Assistant

Production-ready INT428 project built with React (Vite), Tailwind CSS, and Groq API.

## Features

- Domain-specific AI chatbot for makeup queries
- Personalized recommendations using skin type, skin tone, and preference
- Product cards for foundation, lipstick, concealer, and eyeshadow
- Upload-based virtual try-on simulation with before/after preview
- Robust error handling for missing key, API failures, empty input, and network issues

## Tech Stack

- React.js (Vite)
- Tailwind CSS
- Groq API (`VITE_GROQ_API_KEY`)

## Folder Structure

```text
glowai/
├── src/
│   ├── components/
│   │   ├── ChatBox.jsx
│   │   ├── ProductCard.jsx
│   │   ├── Navbar.jsx
│   │   ├── TryOn.jsx
│   ├── pages/
│   │   ├── Home.jsx
│   ├── services/
│   │   ├── groqService.js
│   ├── data/
│   │   ├── products.js
│   ├── App.jsx
│   ├── main.jsx
│   ├── styles.css
├── .env.example
├── package.json
├── tailwind.config.js
├── postcss.config.js
```

## AI Prompting Strategy

The chatbot sends a structured expert prompt to Groq and asks for:

- Skin Analysis
- Product Suggestions (3 items)
- Why This Works (short explanation)

User profile context is injected into the prompt:

- skin type
- skin tone
- look preference

## Error Handling Included

- Missing API key: user-facing warning in chat panel
- Empty input: immediate validation message
- API/Rate-limit/server errors: clean fallback handling
- Network issues: automatic retry + manual retry button

## Setup Instructions

1. Install Node.js
- Download and install Node.js LTS from https://nodejs.org
- Verify installation:

```bash
node -v
npm -v
```

2. Install dependencies

```bash
npm install
```

3. Create `.env` from example

```bash
copy .env.example .env
```

Then edit `.env`:

```env
VITE_GROQ_API_KEY=your_real_groq_api_key
```

4. Run the project

```bash
npm run dev
```

Open:

http://localhost:5173

5. Production build check

```bash
npm run build
```

## Notes

- Do not expose your real Groq API key publicly.
- This app is ready for local demo and viva presentation use.
