import mongoose from "mongoose";
import Course from "../models/Course.js";
import { buildLessonContext } from "../utils/lessonContext.js";
import Lesson from "../models/Lesson.js";
import { generateLesson } from "../services/ai.js";
import { ApiError } from "@google/genai";

export async function getLesson(req, res)
{
    try
    {
        const { courseId, lessonId } = req.params;

        if (!mongoose.isObjectIdOrHexString(courseId) ||
            !mongoose.isObjectIdOrHexString(lessonId))
        {
            return res.status(400).json({
                error: "Invalid course or lesson ID"
            });
        }

        const course = await Course.findOne({
            _id: courseId,
            createdBy: req.auth.payload.sub,
            "modules.lessons._id": lessonId
        })
            .select("originalPrompt title level prerequisites modules")
            .lean();

        if (!course)
        {
            return res.status(404).json({
                error: "Course or lesson not found"
            });
        }

        const cached = await Lesson.findOne({
            _id: lessonId,
            courseId
        }).lean();

        if (cached)
        {
            return res.status(200).json({
                lesson: cached
            });
        }

        const context = buildLessonContext(course, lessonId);
        const data = await generateLesson(context);

        const lesson = await Lesson.create({
            ...data,
            _id: lessonId,
            courseId
        });

        return res.status(200).json({ lesson });



    }
    catch (error)
    {
        console.error(error.name, error.message);

        if (error.code === "CONTENT_BLOCKED")
        {
            return res.status(422).json({
                error: "Lesson generation was blocked."
            });
        }

        if (error.code === "GENERATION_FAILED")
        {
            return res.status(502).json({
                error: "Unable to generate a complete lesson."
            });
        }

        if (error.name === "TimeoutError" ||
            error.status === 504 ||
            error.status === 408)
        {
            return res.status(504).json({
                error: "Lesson generation timed out."
            });
        }

        if (error instanceof ApiError &&
            (error.status === 429 || error.status >= 500))
        {
            return res.status(503).json({
                error: "Lesson generation is temporarily unavailable."
            });
        }

        return res.status(500).json({
            error: "Unable to fetch lesson."
        });
    }
}