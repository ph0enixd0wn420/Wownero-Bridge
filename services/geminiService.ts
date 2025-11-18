import { GoogleGenAI } from "@google/genai";
import { ConversionResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getConversionPlan = async (
  amount: string,
  fromTokenSymbol: string
): Promise<ConversionResponse> => {
  try {
    const prompt = `
      I want to convert ${amount} ${fromTokenSymbol} (ERC20) to Wownero (WOW).
      
      Context: You are the backend logic for a specialized bridge app that uses "NonLogs.io" as the primary liquidity source/DEX market reference.
      
      Please perform the following:
      1. Search specifically for the current price of ${fromTokenSymbol} and Wownero (WOW) using NonLogs.io market data if available via Google Search, or general aggregates if not.
      2. Calculate approximately how many WOW coins I would get for ${amount} ${fromTokenSymbol} based on these rates.
      3. Provide a concise step-by-step guide on how the swap would ideally work on NonLogs.io.
      4. Be helpful but maintain the slightly chaotic/fun spirit of the Wownero community.
      
      CRITICAL INSTRUCTION:
      At the very end of your response, strictly append a machine-readable summary block exactly like this (do not use code blocks for this part, just plain text):

      ---SUMMARY---
      ESTIMATED_WOW: <just the number, e.g. 5000>
      ESTIMATED_FEES: <short string description, e.g. "$20 ETH Gas + 0.5% NonLogs Fee">
      ---END---
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    // Extract grounding chunks (sources) if available
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map(
      (chunk: any) => ({
        web: chunk.web,
      })
    );

    const fullText = response.text || "No response generated.";
    
    // Parse the machine readable block
    let estimatedAmount = "Unknown";
    let estimatedFees = "Unknown";

    const summaryMatch = fullText.match(/---SUMMARY---([\s\S]*?)---END---/);
    if (summaryMatch) {
      const summaryContent = summaryMatch[1];
      const wowMatch = summaryContent.match(/ESTIMATED_WOW:\s*(.*)/);
      const feesMatch = summaryContent.match(/ESTIMATED_FEES:\s*(.*)/);

      if (wowMatch) estimatedAmount = wowMatch[1].trim();
      if (feesMatch) estimatedFees = feesMatch[1].trim();
    }

    // Remove the summary block from the display text to keep it clean
    const displayText = fullText.replace(/---SUMMARY---[\s\S]*?---END---/, '').trim();

    return {
      text: displayText,
      estimatedAmount,
      estimatedFees,
      groundingChunks: groundingChunks,
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to fetch conversion plan.");
  }
};