import { generateCourse } from "../services/ai.js";
import { ApiError } from "@google/genai";


export async function createCourse(req,res)
{
    try
    {
        const userInput = req.body.prompt;
        const data = await generateCourse(userInput);

        return res.status(200).json(data);
    }
    catch (error)
    {
        if(error.code === "CONTENT_BLOCKED")
        {
            return res.status(422).json(
                {
                    error: "Unable to generate this course. Please rephrase your request."
                }
            );
        }

        if(error.code === "GENERATION_FAILED")
        {
            return res.status(502).json(
                {
                    error: "Unable to generate a complete course, Please try again later."
                }
            );
        }

        if(error.name === "TimeoutError" || error.status === 504 || error.status === 408)
        {
            return res.status(504).json(
                {
                    error: "Course generation timed out, Please try again later."
                }
            );
        }

        if(error instanceof ApiError)
        {
            if(error.status === 429 || error.status >=500)
            {
                return res.status(503).json(
                    {
                        error:"Course generation is temporarily unavailable. Please try again later."

                    }
                );
            }
        }

        return res.status(500).json(
            {
                error: "Something went wrong while generating your course."
            }
        );
    }
}