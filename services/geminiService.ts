import { GoogleGenAI, Type } from "@google/genai";
import { WordItem } from '../types';

// Helper to get fresh instance
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are an expert English vocabulary teacher. 
Your task is to process user input (which may contain mixed Chinese and English text) and extract English words or phrases to create a study list.

Rules:
1. Identify all English words or phrases in the input.
2. Ignore Chinese characters in the source text, but use Chinese for the 'meaning' field explanation.
3. If the input is just a list of English words, process them directly.
4. For each word, provide:
   - 'word': The English word or phrase.
   - 'phonetic': The IPA phonetic symbol (e.g., /həˈləʊ/).
   - 'meaning': The definition in Chinese (中文).
   - 'example': A good English example sentence containing the word.
   - 'note': Any special usage notes, collocations, or synonyms (in mixed English/Chinese).
`;

export const processTextToWords = async (text: string): Promise<WordItem[]> => {
  const ai = getAI();
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Extract and enrich English words from this text: "${text}"`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING },
              phonetic: { type: Type.STRING },
              meaning: { type: Type.STRING },
              example: { type: Type.STRING },
              note: { type: Type.STRING },
            },
            required: ["word", "phonetic", "meaning", "example"],
          },
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as WordItem[];
    }
    throw new Error("No data returned from AI");
  } catch (error) {
    console.error("Gemini Text Error:", error);
    throw error;
  }
};

export const processImageToWords = async (base64Image: string, mimeType: string): Promise<WordItem[]> => {
  const ai = getAI();

  try {
    // Step 1: Vision Model to extract text
    // We use gemini-2.5-flash-image for vision tasks
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image
            }
          },
          {
            text: "List all the English vocabulary words found in this image. Ignore Chinese text. Just return the English words separated by commas."
          }
        ]
      }
    });

    const extractedText = response.text;
    
    if (!extractedText) {
        throw new Error("Could not read text from image");
    }

    // Step 2: Use the extracted text to get the structured JSON data
    // We pass the extracted text to our existing text processor
    return await processTextToWords(extractedText);

  } catch (error) {
    console.error("Gemini Vision Error:", error);
    throw error;
  }
};
