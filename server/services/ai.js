import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { z } from "zod";
import { coursePrompt, lessonPrompt } from "./prompts.js";
import { courseResponseSchema, lessonResponseSchema } from "../utils/schemas.js";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const MAX_ATTEMPTS = 3;

const courseConfig = {
    name: "course",
    prompt: coursePrompt,
    schema: courseResponseSchema,
    jsonSchema: z.toJSONSchema(courseResponseSchema)
};

const lessonConfig = {
    name: "lesson",
    prompt: lessonPrompt,
    schema: lessonResponseSchema,
    jsonSchema: z.toJSONSchema(lessonResponseSchema)
};

async function generateStructured(contents, config)
{
    const { name, prompt, schema, jsonSchema } = config;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++)
    {
        const label = `[${name}] Attempt ${attempt}`;
        const start = performance.now();

        const response = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL,

            contents,

            config: {
                systemInstruction: prompt,
                responseMimeType: "application/json",
                responseJsonSchema: jsonSchema,

                thinkingConfig: {
                    thinkingLevel: ThinkingLevel.LOW
                }
            }
        });

        const seconds = (performance.now() - start) / 1000;

        console.log(`${label} took ${seconds.toFixed(2)}s`);
        console.log(`${label} token usage:`, response.usageMetadata);

        const blockReason = response.promptFeedback?.blockReason;
        const finishReason = response.candidates?.[0]?.finishReason;

        if (blockReason || finishReason === "SAFETY")
        {
            const error = new Error("Content blocked by Gemini");
            error.code = "CONTENT_BLOCKED";
            throw error;
        }

        const text = response.text;

        if (!text)
        {
            console.warn(`${label}: Empty response`);
            continue;
        }

        let parsedResponse;

        try
        {
            parsedResponse = JSON.parse(text);
        }
        catch
        {
            console.warn(`${label}: Invalid JSON`);
            continue;
        }

        const result = schema.safeParse(parsedResponse);

        if (!result.success)
        {
            console.warn(`${label}: Invalid structure`, result.error.issues);
            continue;
        }

        return result.data;
    }

    const error = new Error(`Failed to generate ${name}`);
    error.code = "GENERATION_FAILED";
    throw error;
}

export function generateCourse(userInput)
{
    return generateStructured(userInput, courseConfig);
}

export function generateLesson(context)
{
    return generateStructured(
        JSON.stringify(context),
        lessonConfig
    );
}