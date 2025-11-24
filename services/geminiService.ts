import { GoogleGenAI, Part } from "@google/genai";
import { GenerationModel, ImageSize, AnalysisModel, ThinkingModel } from "../types";

// Helper to check for API key selection
// If force is true, it prompts the user to select a key regardless of current state.
const ensureApiKey = async (force: boolean = false) => {
  const aiStudio = (window as any).aistudio;
  if (!aiStudio) return;

  let shouldOpen = force;
  if (!shouldOpen && typeof aiStudio.hasSelectedApiKey === 'function') {
    shouldOpen = !(await aiStudio.hasSelectedApiKey());
  }

  if (shouldOpen && typeof aiStudio.openSelectKey === 'function') {
    await aiStudio.openSelectKey();
  }
};

const getAIClient = () => {
  // Always create a new instance to pick up the potential new key from process.env.API_KEY
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// Wrapper for API calls to handle 403/404 errors by re-prompting for key
async function withRetry<T>(
  operation: (ai: GoogleGenAI) => Promise<T>, 
  requireInitialKey: boolean = false
): Promise<T> {
  // If the operation is known to require a paid key (like Pro models), check initially
  if (requireInitialKey) {
    await ensureApiKey();
  }

  const execute = async () => {
    const ai = getAIClient();
    return await operation(ai);
  };

  try {
    return await execute();
  } catch (error: any) {
    console.error("Gemini API Error details:", error);
    
    // Robust error message extraction to handle various SDK error formats
    let msg = '';
    
    // 1. Check standard error message
    if (error?.message) msg += error.message;
    
    // 2. Check for detailed error object structure often returned by JSON APIs
    if (error?.error?.message) msg += ' ' + error.error.message;
    
    // 3. Fallback to stringifying the whole object if it's not a standard Error
    try {
      msg += ' ' + JSON.stringify(error);
    } catch (e) {
      // ignore serialization errors
    }
    
    msg = msg.toLowerCase();
    
    // Check for Permission Denied (403) or Not Found (404)
    // 403: "The caller does not have permission"
    // 404: "Requested entity was not found" (often happens if project/key is invalid)
    const isPermissionError = 
      msg.includes('403') || 
      msg.includes('permission_denied') || 
      msg.includes('caller does not have permission');
      
    const isNotFoundError = 
      msg.includes('404') || 
      msg.includes('not_found') ||
      msg.includes('requested entity was not found');

    if (isPermissionError || isNotFoundError) {
      console.warn("API Key permission issue (403/404). Prompting for key selection...");
      // Force open key selector
      await ensureApiKey(true);
      // Retry operation with new client/key
      return await execute();
    }
    
    // If it's another error, throw it
    throw error;
  }
}

interface GenerateImageParams {
  prompt: string;
  style: string;
  aspectRatio: string;
  apiAspectRatio: string;
  model: GenerationModel;
  imageSize?: ImageSize;
  referenceImageBase64?: string;
  referenceImageMime?: string;
}

export const generateOrEditImage = async (params: GenerateImageParams): Promise<string> => {
  const { prompt, style, aspectRatio, apiAspectRatio, model, imageSize, referenceImageBase64, referenceImageMime } = params;

  // Construct the full prompt
  let fullPrompt = prompt;
  if (style && style !== "None") {
    fullPrompt += `, in ${style} style`;
  }
  // If the user selected an aspect ratio that isn't natively supported, enforce it via prompt
  if (aspectRatio !== apiAspectRatio) {
    fullPrompt += `, aspect ratio ${aspectRatio}`;
  }

  const parts: Part[] = [];

  // If we have a reference image, add it first (Image Editing / Image-to-Image)
  if (referenceImageBase64 && referenceImageMime) {
    parts.push({
      inlineData: {
        data: referenceImageBase64,
        mimeType: referenceImageMime,
      },
    });
    parts.push({ text: fullPrompt });
  } else {
    // Text-to-Image
    parts.push({ text: fullPrompt });
  }

  const config: any = {
    imageConfig: {
      aspectRatio: apiAspectRatio,
    },
  };

  // Image size is only for Pro model
  if (model === GenerationModel.PRO_IMAGE && imageSize) {
    config.imageConfig.imageSize = imageSize;
  }

  // We require an initial key check if it's a Pro model
  const isPro = model === GenerationModel.PRO_IMAGE;

  return withRetry(async (ai) => {
    const response = await ai.models.generateContent({
      model: model,
      contents: { parts },
      config: config,
    });

    // Extract image
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
        }
      }
    }
    throw new Error("No image generated.");
  }, isPro);
};

export const analyzeImage = async (imageBase64: string, mimeType: string, prompt: string): Promise<string> => {
  return withRetry(async (ai) => {
    const response = await ai.models.generateContent({
      model: AnalysisModel.PRO_ANALYSIS,
      contents: {
        parts: [
          {
            inlineData: {
              data: imageBase64,
              mimeType: mimeType,
            },
          },
          { text: prompt || "Analyze this image." },
        ],
      },
    });

    return response.text || "No analysis provided.";
  }, true); // Always require key check for Pro Analysis
};

export const thinkingChat = async (prompt: string): Promise<string> => {
  return withRetry(async (ai) => {
    const response = await ai.models.generateContent({
      model: ThinkingModel.PRO_THINKING,
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 32768 } // Max for Pro
      }
    });

    return response.text || "I thought hard but couldn't come up with an answer.";
  }, true); // Always require key check for Pro Thinking
};