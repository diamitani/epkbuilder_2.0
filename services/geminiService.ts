import { GoogleGenAI, Type, Schema } from "@google/genai";
import { FullEpkData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    bio_section: {
      type: Type.OBJECT,
      properties: {
        headline: { type: Type.STRING },
        short_bio: { type: Type.STRING },
        long_bio: { type: Type.STRING },
        pull_quote: { type: Type.STRING },
      },
      required: ["headline", "short_bio", "long_bio", "pull_quote"],
    },
    social_section: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        engagement_summary: { type: Type.STRING },
      },
      required: ["summary", "engagement_summary"],
    },
    booking_section: {
      type: Type.OBJECT,
      properties: {
        headline: { type: Type.STRING },
        services_copy: { type: Type.STRING },
        pricing_copy: { type: Type.STRING },
        booking_cta: { type: Type.STRING },
      },
      required: ["headline", "services_copy", "pricing_copy", "booking_cta"],
    },
    rider_section: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        tech_summary: { type: Type.STRING },
        hospitality_summary: { type: Type.STRING },
      },
      required: ["summary", "tech_summary", "hospitality_summary"],
    },
  },
  required: ["bio_section", "social_section", "booking_section", "rider_section"],
};

export const generateEpkContent = async (data: FullEpkData) => {
  const prompt = `
    You are a professional music publicist and EPK (Electronic Press Kit) builder.
    Generate professional, high-impact marketing copy for an artist based on the following raw input.

    Artist Name: ${data.project.artist_name}
    Genre: ${data.project.genre}
    Location: ${data.project.location}
    Vibe/Branding: ${data.content.branding.raw.vibe}

    Raw Bio Data:
    ${JSON.stringify(data.content.bio.raw)}

    Raw Social Data:
    ${JSON.stringify(data.content.social.raw)}

    Raw Booking Data:
    ${JSON.stringify(data.content.booking.raw)}

    Raw Rider Data:
    ${JSON.stringify(data.content.rider.raw)}

    Raw Press Quotes:
    ${JSON.stringify(data.content.press.raw)}

    Instructions:
    1. Bio: Create a catchy headline, a short bio (elevator pitch), a detailed long bio, and extract a powerful pull quote.
    2. Social: Summarize their presence and create a "hype" engagement summary based on the stats provided (or imply potential if stats are low).
    3. Booking: Professionalize the services offered and pricing. Create a strong Call to Action.
    4. Rider: Summarize the technical and hospitality needs professionally.

    Tone: Professional, engaging, and aligned with the "${data.content.branding.raw.vibe}" vibe.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating EPK content:", error);
    throw error;
  }
};
