import { GoogleGenAI, Type, Schema } from "@google/genai";
import { CountryInfo } from "../types";

const apiKey = process.env.API_KEY;

// Define the response schema for structured output
const countryInfoSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    description: {
      type: Type.STRING,
      description: "A short, engaging introduction about the country for a 10-year-old child (max 3 sentences).",
    },
    capital: {
      type: Type.STRING,
      description: "The capital city of the country.",
    },
    capitalLat: {
      type: Type.NUMBER,
      description: "The latitude of the capital city.",
    },
    capitalLng: {
      type: Type.NUMBER,
      description: "The longitude of the capital city.",
    },
    funFact: {
      type: Type.STRING,
      description: "One amazing, surprising, or funny fact about this country that a kid would love.",
    },
    food: {
      type: Type.STRING,
      description: "One famous food or dish from this country.",
    },
    greeting: {
      type: Type.STRING,
      description: "How to say 'Hello' in the local language (include the pronunciation if needed).",
    },
  },
  required: ["description", "capital", "capitalLat", "capitalLng", "funFact", "food", "greeting"],
};

export const fetchCountryInfo = async (countryName: string): Promise<CountryInfo | null> => {
  if (!apiKey) {
    console.error("API Key is missing");
    return null;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const prompt = `Tell me about ${countryName}. The audience is a curious 10-year-old girl who loves geography. Keep it cheerful and easy to understand. Provide the specific latitude and longitude for the capital city. Return the response in JSON format according to the schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: countryInfoSchema,
        temperature: 0.7,
      },
    });

    const text = response.text;
    if (!text) return null;

    return JSON.parse(text) as CountryInfo;
  } catch (error) {
    console.error("Error fetching country info:", error);
    return null;
  }
};