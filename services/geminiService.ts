import { GoogleGenAI, Type } from "@google/genai";
import { Meeting } from "../types";

// Initialize Gemini
// NOTE: In a real app, keys should be proxy-ed or securely managed.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const MODEL_NAME = "gemini-2.5-flash";

export const analyzeMeetingTranscript = async (transcript: string): Promise<Partial<Meeting>> => {
  if (!process.env.API_KEY) {
    console.warn("No API Key found for Gemini");
    return mockAnalysis(transcript);
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Analyze the following meeting transcript. Extract a summary, key decisions, action items, and a sentiment score (0-100).
      
      Transcript:
      ${transcript}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            keyDecisions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            sentimentScore: { type: Type.NUMBER },
            actionItems: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  description: { type: Type.STRING },
                  assignee: { type: Type.STRING },
                  priority: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
                  dueDateSuggestions: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    const data = JSON.parse(text);
    
    // Map to our internal types
    return {
      summary: data.summary,
      keyDecisions: data.keyDecisions,
      sentimentScore: data.sentimentScore,
      actionItems: data.actionItems.map((item: any, index: number) => ({
        id: `ai-gen-${Date.now()}-${index}`,
        description: item.description,
        assignee: item.assignee || "Unassigned",
        priority: item.priority,
        status: 'TODO',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // Default 7 days
      }))
    };

  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return mockAnalysis(transcript);
  }
};

export const queryKnowledgeGraph = async (query: string, meetings: Meeting[]): Promise<string> => {
  if (!process.env.API_KEY) return "Please provide an API Key to use the Knowledge Graph.";

  try {
    // Construct a context from all meetings (RAG-lite)
    const context = meetings.map(m => `
      Date: ${m.date}
      Title: ${m.title}
      Summary: ${m.summary}
      Decisions: ${m.keyDecisions?.join(', ')}
    `).join('\n---\n');

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are the MeetingOS intelligent assistant. Answer the user's query based strictly on the provided meeting context.
      
      Context:
      ${context}
      
      User Query: ${query}`,
    });

    return response.text || "I couldn't find an answer in your meeting history.";
  } catch (error) {
    console.error("KG Query failed:", error);
    return "Sorry, I encountered an error searching your meeting knowledge base.";
  }
};

// Fallback for demo purposes if no API key
const mockAnalysis = (transcript: string): Partial<Meeting> => {
  return {
    summary: "This is a simulated summary because the Gemini API key is missing. The team discussed project timelines and budget constraints.",
    keyDecisions: ["Use Gemini 2.5 Flash", "Launch in Q4"],
    sentimentScore: 75,
    actionItems: [
      {
        id: 'mock-1',
        description: 'Configure API Key in .env',
        assignee: 'Developer',
        priority: 'High' as any,
        status: 'TODO',
        dueDate: new Date().toISOString()
      }
    ]
  };
};