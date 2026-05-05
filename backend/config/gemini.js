import { GoogleGenerativeAI } from "@google/generative-ai";

if (!process.env.GEMINI_API_KEY) {
  console.warn("WARNING: GEMINI_API_KEY not set. AI screening will be disabled.");
}

const genAI = process.env.GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

export const getGeminiModel = () => {
  if (!genAI) {
    throw new Error("Gemini API key not configured");
  }
  return genAI.getGenerativeModel({
    model: "gemini-2.5-flash-lite",
    // Free tier: 15 requests/minute, 1M tokens/day
  });
};
