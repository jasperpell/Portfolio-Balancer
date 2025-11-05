/*
import { GoogleGenAI, Type } from "@google/genai";
import { Allocation, GeminiAdviceResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const generateReallocationAdvice = async (
    currentValues: { stock: number, crypto: number, retirement: number },
    targetAllocation: Allocation,
    totalValue: number
): Promise<GeminiAdviceResponse> => {
    
    const currentStockPercent = totalValue > 0 ? (currentValues.stock / totalValue) * 100 : 0;
    const currentCryptoPercent = totalValue > 0 ? (currentValues.crypto / totalValue) * 100 : 0;
    const currentRetirementPercent = totalValue > 0 ? (currentValues.retirement / totalValue) * 100 : 0;

    const prompt = `
        You are a financial advisor AI. Your task is to provide clear, actionable steps for a user to reallocate their investment portfolio to meet their goals.
        Do not provide any financial advice disclaimers. Focus only on the reallocation calculations.

        Current Portfolio State:
        - Total Value: $${totalValue.toFixed(2)}
        - Current Stock Value: $${currentValues.stock.toFixed(2)} (${currentStockPercent.toFixed(2)}%)
        - Current Crypto Value: $${currentValues.crypto.toFixed(2)} (${currentCryptoPercent.toFixed(2)}%)
        - Current Retirement Value: $${currentValues.retirement.toFixed(2)} (${currentRetirementPercent.toFixed(2)}%)

        User's Target Allocation:
        - Target Stocks: ${targetAllocation.stock}%
        - Target Crypto: ${targetAllocation.crypto}%
        - Target Retirement: ${targetAllocation.retirement}%

        Based on this, calculate the difference between the current and target dollar values for each category. 
        Provide a concise one-sentence summary and a list of actions (BUY or SELL) the user should take to rebalance their portfolio.
        The amounts in the actions should be positive numbers representing the amount to buy or sell.
        Only include actions where the difference is significant (more than $1).
    `;

    const responseSchema = {
        type: Type.OBJECT,
        properties: {
            summary: {
                type: Type.STRING,
                description: "A concise, one-sentence summary of the reallocation plan."
            },
            actions: {
                type: Type.ARRAY,
                description: "A list of actions to rebalance the portfolio.",
                items: {
                    type: Type.OBJECT,
                    properties: {
                        type: {
                            type: Type.STRING,
                            enum: ["BUY", "SELL"],
                            description: "The type of action to take."
                        },
                        assetClass: {
                            type: Type.STRING,
                            enum: ["Stocks", "Crypto", "Retirement"],
                            description: "The asset class to act upon."
                        },
                        amount: {
                            type: Type.NUMBER,
                            description: "The dollar amount to buy or sell."
                        }
                    },
                     required: ["type", "assetClass", "amount"]
                }
            }
        },
        required: ["summary", "actions"]
    };

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: responseSchema,
            temperature: 0.2
        },
    });

    const jsonText = response.text.trim();
    const parsedResponse = JSON.parse(jsonText);

    // Ensure amounts are positive numbers
    parsedResponse.actions = parsedResponse.actions.map((action: any) => ({
        ...action,
        amount: Math.abs(action.amount)
    }));
    
    return parsedResponse as GeminiAdviceResponse;
};
*/
