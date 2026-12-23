import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { z } from "zod";
import { coursePrompt } from "./prompts.js";
import { courseResponseSchema } from "../utils/schemas.js";

const ai = new GoogleGenAI(
    {
        apiKey: process.env.GEMINI_API_KEY
    }
);

const MAX_ATTEMPTS = 3
const responseSchema = z.toJSONSchema(courseResponseSchema);

export async function generateCourse(userInput)
{
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++)
    {
        console.time(`Generation attempt ${attempt}`);
        const response = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL,

            contents: userInput,

            config: {
                systemInstruction: coursePrompt,
                responseMimeType: "application/json",
                responseJsonSchema: responseSchema,

                thinkingConfig: {
                    thinkingLevel: ThinkingLevel.LOW
                }
            }
        });
        console.timeEnd(`Generation attempt ${attempt}`);

        // Display token consumption
        console.log("Token usage:", response.usageMetadata);

        const blockReason = response.promptFeedback?.blockReason;
        const finishReason = response.candidates?.[0]?.finishReason;

        if (blockReason || finishReason === "SAFETY")
        {
            const error = new Error("Content blocked by Gemini");
            error.code = "CONTENT_BLOCKED";
            throw error;
        }

        if (!response.text)
        {
            console.warn(`Attempt ${attempt}: Empty response`);
            continue;
        }

        let parsedResponse;

        try
        {
            parsedResponse = JSON.parse(response.text);
        }
        catch (error)
        {
            console.warn(`Attempt ${attempt}: Invalid JSON`);
            continue;
        }

        const result = courseResponseSchema.safeParse(parsedResponse);

        if (!result.success)
        {
            console.warn(`Attempt ${attempt}: Invalid structure`);
            console.error(result.error.issues);
            continue;
        }

        return result.data;
    }

    const error = new Error("Failed to generate course");
    error.code = "GENERATION_FAILED";
    throw error;
}