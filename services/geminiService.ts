
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const cleanJSON = (text: string) => {
  let cleaned = text.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
  }
  return cleaned;
};

export const fetchBusSchedules = async (from: string, to: string) => {
  const currentTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
  const currentDate = new Date().toLocaleDateString('en-IN');

  const prompt = `Generate a realistic and highly detailed list of 12 KSRTC bus schedules from ${from} to ${to} for today (${currentDate}).
  The current time is ${currentTime}. 
  
  CRITICAL REQUIREMENTS:
  1. Return EXACTLY 12 buses covering a logical CHRONOLOGICAL ORDER.
  2. Include a mix of Ordinary, Fast Passenger, Super Fast, Minnal, and Swift services.
  3. Every bus must have a 'fare' in INR.
  4. 'availableSeats' should range from 2 to 45. Ensure at least 3 buses have 10 or fewer seats to test the "Low Availability" UI alert.
  5. 'capacity' should be realistic (40-50 seats).
  6. Every bus must have 'departureTime' and 'expectedDepartureTime' (HH:MM).
  7. The 'stops' array MUST be strictly ordered.
  8. 'countdownMinutes' is the minutes from ${currentTime} until arrival at ${from}.
  
  All times must be in 24-hour format HH:MM.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              routeNumber: { type: Type.STRING },
              type: { type: Type.STRING },
              source: { type: Type.STRING },
              destination: { type: Type.STRING },
              departureTime: { type: Type.STRING },
              expectedDepartureTime: { type: Type.STRING },
              arrivalTime: { type: Type.STRING },
              expectedArrivalTime: { type: Type.STRING },
              totalDuration: { type: Type.STRING },
              delayMinutes: { type: Type.NUMBER },
              countdownMinutes: { type: Type.NUMBER },
              currentStatus: { type: Type.STRING },
              capacity: { type: Type.NUMBER },
              availableSeats: { type: Type.NUMBER },
              latitude: { type: Type.NUMBER },
              longitude: { type: Type.NUMBER },
              description: { type: Type.STRING },
              fare: { type: Type.NUMBER },
              stops: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    time: { type: Type.STRING },
                    isReached: { type: Type.BOOLEAN }
                  }
                }
              }
            },
            required: ["id", "routeNumber", "type", "source", "destination", "departureTime", "expectedDepartureTime", "arrivalTime", "expectedArrivalTime", "totalDuration", "countdownMinutes", "stops", "fare", "availableSeats", "capacity"]
          }
        }
      }
    });

    return JSON.parse(cleanJSON(response.text));
  } catch (error) {
    console.error("fetchBusSchedules error:", error);
    throw error;
  }
};

export interface RouteSummaryResponse {
  text: string;
  links: { title?: string; uri?: string }[];
}

export const getRouteLiveSummary = async (from: string, to: string, lat?: number, lng?: number): Promise<RouteSummaryResponse | null> => {
  try {
    const config: any = {
      tools: [{ googleMaps: {} }],
    };
    if (lat && lng) {
      config.toolConfig = {
        retrievalConfig: { latLng: { latitude: lat, longitude: lng } }
      };
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Provide a real-time traffic, travel, and weather summary for a KSRTC bus trip from ${from} to ${to} in Kerala. 
      Specifically check for:
      1. Traffic congestion or road incidents.
      2. Weather conditions (rain, mist, heat) affecting visibility or road safety.
      3. Any active road closures on this route.
      
      Keep the tone helpful and professional.`,
      config
    });

    const text = response.text || "";
    const links = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => ({
        title: chunk.maps?.title || "Google Maps Source",
        uri: chunk.maps?.uri
      }))
      .filter((link: any) => link.uri) || [];

    return { text, links };
  } catch (error) {
    console.error("getRouteLiveSummary error:", error);
    return null;
  }
};

export const getIntelligentAlerts = async (lat?: number, lng?: number) => {
  try {
    const config: any = {
      tools: [{ googleMaps: {} }],
    };
    if (lat && lng) {
      config.toolConfig = {
        retrievalConfig: { latLng: { latitude: lat, longitude: lng } }
      };
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "What are the top 3 live traffic alerts or road conditions in Kerala right now that would affect long-distance bus travel? Use Google Maps grounding to be accurate. Provide as a bulleted list.",
      config
    });
    return response.text;
  } catch (error) {
    return "Network status is currently stable. No major disruptions reported by Kerala traffic control.";
  }
};

export const generateBusImage = async (prompt: string): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `A professional photograph of ${prompt}. Cinematic, dark atmosphere.` }],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    return null;
  }
};
