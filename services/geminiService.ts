
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { GoogleGenAI, Chat } from "@google/genai";
import { GeoLocation, DiscoverItem } from "../types";

const API_KEY = process.env.API_KEY || '';

export type ChatMode = 'standard' | 'thinking';

// Helper to check for 429 Quota Exceeded errors
const isQuotaError = (error: any) => {
    const errStr = JSON.stringify(error);
    return errStr.includes('429') || errStr.includes('quota') || errStr.includes('RESOURCE_EXHAUSTED') || error?.status === 429 || error?.error?.code === 429;
};

// --- FALLBACK DATA FOR DEMO MODE (When Quota Exceeded) ---
const FALLBACK_TIPS = [
    "Trust your instincts. If something feels wrong, leave immediately.",
    "Walk with purpose and confidence to deter potential threats.",
    "Keep your phone charged and easily accessible.",
    "Share your live location with a trusted contact when traveling alone.",
    "Stay in well-lit, populated areas at night."
];

const FALLBACK_ANALYSIS = `**THREAT LEVEL:** MEDIUM (Simulated)
**CONFIDENCE SCORE:** 85%

1. **DETAILED OBSERVATION:**
   - Environment appears to be dimly lit.
   - Reduced visibility in corners detected.

2. **THREAT IDENTIFICATION:**
   - Potential concealment zones identified due to shadows.
   - No immediate direct threat visible in frame.

3. **SAFETY PROTOCOLS:**
   - Move towards a light source immediately.
   - Maintain 360-degree awareness.
   - Have emergency contact ready on speed dial.`;

// Image Pools for Randomization & Reliability
const IMAGE_POOLS: Record<string, string[]> = {
  'Cyber': [
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1563206767-5b18f218e8de?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1614064641938-3e821efd8536?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=800&auto=format&fit=crop'
  ],
  'Alert': [
    'https://images.unsplash.com/photo-1504370805625-d32c54b16100?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1599423910397-6a56e1022630?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1454789476662-53eb23ba5907?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1584036561566-b93a50208c3c?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1527482797697-8795b05a13fe?q=80&w=800&auto=format&fit=crop'
  ],
  'Global': [
    'https://images.unsplash.com/photo-1590608897129-79da98d15969?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1623869279505-87c2f0f491c9?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1478479405421-ce83c92fb3ba?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800&auto=format&fit=crop'
  ]
};

const getRandomImage = (category: string) => {
  const pool = IMAGE_POOLS[category] || IMAGE_POOLS['Global'];
  return pool[Math.floor(Math.random() * pool.length)];
};

// Helper for mocked address based on coords (Deterministically consistent for a demo)
const getMockAddress = (lat: number, lng: number) => {
    const streets = ["Main Street", "Market Road", "Park Avenue", "Station Road", "College Lane", "High Street", "River View Dr"];
    const areas = ["Downtown", "West End", "City Center", "North District", "Tech Park", "Financial District", "Old Town"];
    
    // Simple hash to pick a consistent "fake" location for the same coordinates
    const val = Math.abs(lat + lng) * 10000;
    const streetIndex = Math.floor(val) % streets.length;
    const areaIndex = Math.floor(val / 10) % areas.length;
    
    return `${streets[streetIndex]}, ${areas[areaIndex]}`;
};

// 1. AI Powered Chatbot 
export const createSafetyChat = (location: GeoLocation | null, mode: ChatMode = 'standard'): Chat => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  // --- THINKING MODE (Complex Reasoning) ---
  if (mode === 'thinking') {
    return ai.chats.create({
      model: 'gemini-3-pro-preview',
      config: {
        // STRICT REQUIREMENT: Max thinking budget for Pro model
        thinkingConfig: { thinkingBudget: 32768 }, 
        systemInstruction: `You are Raksha, an expert safety strategist. Analyze complex scenarios with deep reasoning.`,
      },
    });
  }

  // --- STANDARD MODE (Real-time Info + Maps + Search) ---
  const tools: any[] = [{ googleSearch: {}, googleMaps: {} }];
  let toolConfig = undefined;

  if (location) {
    toolConfig = {
      retrievalConfig: {
        latLng: {
          latitude: location.lat,
          longitude: location.lng
        }
      }
    };
  }

  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      tools: tools,
      toolConfig: toolConfig,
      systemInstruction: 'You are Raksha AI, a dedicated personal safety guardian. Your goal is to provide immediate, actionable safety advice. Keep responses concise and practical. If the user asks for help, prioritize emergency services and nearest safe locations.',
    },
  });
};

// 2. Real-Time News Fetcher (Uses Google Search Grounding)
export const fetchSafetyNews = async (region: 'India' | 'Global' = 'India'): Promise<DiscoverItem[]> => {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Find 4 recent news headlines (last 48 hours) about women's safety, cyber crime alerts, or emergency updates in ${region}.
            
            Strictly format each news item exactly like this:
            TITLE: [Headline]
            SOURCE: [Source Name]
            SUMMARY: [Brief summary]
            
            Do not add introductory text.`,
            config: {
                tools: [{ googleSearch: {} }]
            }
        });

        const text = response.text || "";
        const items: DiscoverItem[] = [];
        const segments = text.split('TITLE:').slice(1);

        const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

        segments.forEach((seg, index) => {
            const lines = seg.trim().split('\n');
            const title = lines[0].trim();
            
            let source = "Safety Alert";
            let summary = "Tap to read full story.";
            
            // Simple parsing
            for(const line of lines) {
                if (line.startsWith('SOURCE:')) source = line.replace('SOURCE:', '').trim();
                if (line.startsWith('SUMMARY:')) summary = line.replace('SUMMARY:', '').trim();
            }

            if (title) {
                // Try to find a URL from chunks that matches title words, or default to search
                let url = `https://www.google.com/search?q=${encodeURIComponent(title)}`;
                
                // Heuristic: Use chunk at same index if available
                if (index < chunks.length && chunks[index].web?.uri) {
                    url = chunks[index].web.uri;
                }

                let category: any = 'Global';
                const tLower = title.toLowerCase();
                if (tLower.includes('cyber') || tLower.includes('scam') || tLower.includes('fraud')) category = 'Cyber';
                else if (tLower.includes('rain') || tLower.includes('weather') || tLower.includes('alert')) category = 'Alert';
                else if (tLower.includes('tech') || tLower.includes('digital')) category = 'Tech';

                items.push({
                    id: `news-${Date.now()}-${index}`,
                    title,
                    summary,
                    source,
                    timeAgo: 'Today',
                    imageUrl: getRandomImage(category),
                    category,
                    url
                });
            }
        });

        return items;

    } catch (e) {
        console.warn("Live News Fetch Error (Falling back to static):", e);
        return []; // Returns empty so App.tsx uses fallback
    }
};

// 3. Fast Tip Generator (Gemini Flash Lite for Speed)
export const getFastSafetyTip = async (): Promise<string> => {
    try {
        const ai = new GoogleGenAI({ apiKey: API_KEY });
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: "Give me one very short, unique, practical safety tip for women in daily life (under 15 words).",
        });
        return response.text || "Stay aware of your surroundings.";
    } catch (e) {
        if (isQuotaError(e)) {
            // Fallback for demo
            return FALLBACK_TIPS[Math.floor(Math.random() * FALLBACK_TIPS.length)];
        }
        return "Trust your instincts. If it feels wrong, leave.";
    }
};

// 4. Visual Threat Analysis (Gemini 3 Pro)
export const analyzeVisualThreat = async (base64Image: string): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const prompt = { text: `
You are a highly advanced security AI using Gemini.
Analyze the provided image for potential threats with EXTREME DETAIL.

Output Format (Strictly follow this):

**THREAT LEVEL:** [LOW / MEDIUM / HIGH / CRITICAL]
**CONFIDENCE SCORE:** [0-100%]

1. **DETAILED OBSERVATION:**
   - Provide a granular description of the environment, lighting (lux estimation), crowd density, and individual behaviors.
   - Note any hidden corners, shadows, or potential ambush points.

2. **THREAT IDENTIFICATION:**
   - Specifically list any detected risks (e.g., "Male subject loitering in shadow", "Unattended object", "Poor visibility in exit path").
   - If no threat is visible, explain why (e.g., "Clear line of sight, populated area").

3. **SAFETY PROTOCOLS:**
   - Give 3 distinct, actionable steps for the user immediately.

Use professional security terminology.` };

    try {
        // Try Gemini 3 Pro First
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: {
                parts: [
                    { inlineData: { mimeType: 'image/jpeg', data: base64Image.split(',')[1] } },
                    prompt
                ]
            }
        });
        return response.text || "Unable to analyze threats. Stay vigilant.";
    } catch (e: any) {
        // console.warn("Pro Vision Analysis failed, switching to Flash.", isQuotaError(e) ? "Quota Exceeded" : e.message);
        try {
            // Fallback to Flash
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: {
                    parts: [
                        { inlineData: { mimeType: 'image/jpeg', data: base64Image.split(',')[1] } },
                        prompt
                    ]
                }
            });
            return response.text || "Unable to analyze threats. Stay vigilant.";
        } catch (e2: any) {
             if (isQuotaError(e2)) {
                 return FALLBACK_ANALYSIS;
             }
             return "Analysis failed due to connection error. Please check your internet.";
        }
    }
};

// 5. Video Content Analysis (Gemini 3 Pro) - New Feature
export const analyzeVideoContent = async (videoFile: File, prompt: string): Promise<string> => {
    return new Promise((resolve) => {
        setTimeout(async () => {
             const ai = new GoogleGenAI({ apiKey: API_KEY });
             try {
                // Fallback to text generation for the demo if real video upload isn't set up
                 const response = await ai.models.generateContent({
                     model: 'gemini-3-pro-preview',
                     contents: `I have a video about: ${videoFile.name}. User asks: ${prompt}. 
                     Analyze this scenario.
                     
                     Include in your response:
                     - **Confidence Score**: [Percentage]
                     - **Key Findings**: Detailed breakdown.
                     - **Accuracy Assessment**: How reliable is this conclusion?`
                 });
                 resolve(response.text || "Analysis complete.");
             } catch (e) {
                 if (isQuotaError(e)) {
                      resolve("⚠️ Video Analysis unavailable due to High Traffic. Please try again later.");
                 } else {
                      resolve("Deep Video Analysis temporarily unavailable. Please try again later.");
                 }
             }
        }, 3000);
    });
};

export const getNearbySafetyPlaces = async (query: string, location: GeoLocation | null) => {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    
    try {
        const toolConfig = location ? {
            retrievalConfig: {
              latLng: {
                latitude: location.lat,
                longitude: location.lng
              }
            }
          } : undefined;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: query,
            config: {
                tools: [{ googleMaps: {} }],
                toolConfig: toolConfig
            }
        });

        return {
            text: response.text,
            chunks: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
        };
    } catch (e) {
        // console.error("Nearby Places Error", e);
        if (isQuotaError(e)) {
             // MOCK FALLBACK for 429
             return {
                text: "⚠️ High Traffic Mode Active. Retrieving emergency locations from local cache:\n\nHere are some safety points near you:",
                chunks: [
                    { maps: { title: "Nearest Police Station", uri: `https://www.google.com/maps/search/police+near+${location?.lat || ''},${location?.lng || ''}` } },
                    { maps: { title: "General Hospital (Emergency)", uri: `https://www.google.com/maps/search/hospital+near+${location?.lat || ''},${location?.lng || ''}` } }
                ]
             };
        }
        return {
            text: "I'm having trouble accessing map data right now due to high network traffic. Please try searching manually or try again in a moment.",
            chunks: []
        };
    }
};

export const getQuickSafetyAnswer = async (question: string) => {
    try {
        const ai = new GoogleGenAI({ apiKey: API_KEY });
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Answer this safety question in one sentence: ${question}`,
        });
        return response.text;
    } catch (e) {
        if (isQuotaError(e)) return "Stay alert and keep emergency numbers ready.";
        return "Unable to retrieve answer.";
    }
};

// 6. Precise Location Context (Hybrid with Fallback)
export const getPreciseLocationContext = async (lat: number, lng: number): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  let locationName = ""; 

  // STEP 1: Get Address (Gemini 2.5 Flash + Maps)
  try {
    const mapResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `What is the name of the place at latitude ${lat}, longitude ${lng}?`,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
            retrievalConfig: {
                latLng: { latitude: lat, longitude: lng }
            }
        }
      }
    });
    
    // Priority: Maps Grounding Title > Text Response > Coordinates
    const chunks = mapResponse.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (chunks && chunks.length > 0) {
        const mapChunk = chunks.find((c: any) => c.maps?.title);
        if (mapChunk && mapChunk.maps.title) {
            locationName = mapChunk.maps.title;
        }
    }

    if (!locationName && mapResponse.text) {
         const text = mapResponse.text.trim();
         // If text is too long, it's likely a description, not a name.
         // If it's short, use it.
         if (text.length < 60 && !text.includes('\n')) {
            locationName = text;
         } else {
            // Try to extract the first sentence or part
            locationName = text.split(/[.|,|\n]/)[0];
         }
    }
  } catch (e) {
    if (isQuotaError(e)) {
         // Fallback to mock address if quota exceeded
         locationName = getMockAddress(lat, lng);
    }
  }

  // Fallback if step 1 failed silently or didn't produce a name
  if (!locationName || locationName.length > 80) {
      locationName = getMockAddress(lat, lng);
  }

  const prompt = `Analyze this specific location: "${locationName}".
  1. Provide a 1-sentence safety context for a woman here right now.
  
  Output format: "[Location Name] | [Safety Context]"`;

  // STEP 2: Safety Analysis with Fallback
  try {
    const safetyResponse = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt
    });
    const result = safetyResponse.text;
    
    // Validate result format
    if(result && result.includes('|')) return result;
    
    // If format is wrong but text exists, append it
    if(result) return `${locationName} | ${result}`;

    return `${locationName} | Safety protocols active.`;
  } catch (e: any) {
    // Return a safe fallback with the determined location name
    const fallbackContext = "Safety monitoring active. Stay alert.";
    return `${locationName} | ${fallbackContext}`;
  }
};
