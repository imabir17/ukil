import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { MODEL_NAME, SYSTEM_INSTRUCTION } from "../constants";

let chatSession: Chat | null = null;
let genAI: GoogleGenAI | null = null;

const getGenAI = (): GoogleGenAI => {
  if (!genAI) {
    if (!process.env.API_KEY) {
      throw new Error("API_KEY environment variable is not set.");
    }
    genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return genAI;
};

export const initializeChat = (): Chat => {
  const ai = getGenAI();
  chatSession = ai.chats.create({
    model: MODEL_NAME,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.4, // Lower temperature for more factual/consistent legal answers
      tools: [{ googleSearch: {} }], // Enable Google Search for grounding
    },
  });
  return chatSession;
};

export const sendMessageStream = async (
  message: string,
  onChunk: (text: string) => void,
  onSources?: (sources: { title: string; uri: string }[]) => void
): Promise<string> => {
  if (!chatSession) {
    initializeChat();
  }

  if (!chatSession) {
      throw new Error("Failed to initialize chat session.");
  }

  try {
    const resultStream = await chatSession.sendMessageStream({ message });
    
    let fullText = "";
    // Use a Map to deduplicate sources by URI
    const uniqueSources = new Map<string, { title: string; uri: string }>();
    
    for await (const chunk of resultStream) {
      const c = chunk as GenerateContentResponse;
      
      // Handle text content
      if (c.text) {
        fullText += c.text;
        onChunk(c.text);
      }

      // Robustly handle grounding metadata
      const candidate = c.candidates?.[0];
      if (candidate?.groundingMetadata?.groundingChunks) {
        candidate.groundingMetadata.groundingChunks.forEach((chunk: any) => {
          if (chunk.web?.uri) {
            const uri = chunk.web.uri;
            const rawTitle = chunk.web.title;
            
            // Create a fallback title from the domain if the API returns an empty title
            let displayTitle = rawTitle;
            if (!displayTitle || !displayTitle.trim()) {
              try {
                // Extract hostname, e.g., "example.com" from "https://www.example.com/foo"
                displayTitle = new URL(uri).hostname.replace(/^www\./, '');
              } catch (e) {
                displayTitle = 'External Source';
              }
            }

            // Deduplicate based on URI. 
            // If the URI is new, add it.
            // If we already have it but the new one has a better title (original title vs fallback), update it.
            if (!uniqueSources.has(uri)) {
               uniqueSources.set(uri, { title: displayTitle, uri });
            } else {
               const existing = uniqueSources.get(uri);
               // If existing title was just a fallback/hostname and we now have a real rawTitle, update it.
               if (rawTitle && rawTitle.trim() && existing && (!existing.title || existing.title.includes('.'))) {
                   uniqueSources.set(uri, { title: rawTitle, uri });
               }
            }
          }
        });
      }
    }

    // Return collected sources via callback if any exist
    if (uniqueSources.size > 0 && onSources) {
      onSources(Array.from(uniqueSources.values()));
    }
    
    return fullText;
  } catch (error) {
    console.error("Error sending message to Gemini:", error);
    throw error;
  }
};