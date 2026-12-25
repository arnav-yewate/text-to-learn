import mongoose from "mongoose";
import Course from "../models/Course.js";
import { buildLessonContext } from "../utils/lessonContext.js";
import Lesson from "../models/Lesson.js";
import { generateLesson } from "../services/ai.js";
import { ApiError } from "@google/genai";

const pending = new Map();




async function loadOrGenerateLesson(course, lessonId)
{
    const courseId = course._id;

    const cached = await Lesson.findOne({
        _id: lessonId,
        courseId
    }).lean();

    if (cached) return cached;

    const context = buildLessonContext(course, lessonId);

    const data = await generateLesson(context);

    return mongoose.connection.transaction(
        async (session) =>
        {
            const result = await Course.updateOne(
                {
                    _id: courseId,
                    "modules.lessons._id": lessonId
                },
                {
                    $inc: { __v: 1 }
                },
                { session }
            );

            if (result.matchedCount === 0)
            {
                return null;
            }

            const lesson = new Lesson({
                ...data,
                _id: lessonId,
                courseId
            });

            return lesson.save({ session });
        }
    );
}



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

        const key = (courseId + ":" + lessonId).toLowerCase();

        let job = pending.get(key);

        if (!job)
        {
            job = loadOrGenerateLesson(course, lessonId)
                .finally(() => pending.delete(key));

            pending.set(key, job);
        }

        const lesson = await job;

        if (!lesson)
        {
            return res.status(404).json({
                error: "Course or lesson no longer exists."
            });
        }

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

export async function updateLessonCompletion(req, res)
{
    try
    {
        const { courseId, lessonId } = req.params;

        const completed = req.body?.completed;

        if (!mongoose.isObjectIdOrHexString(courseId) ||
            !mongoose.isObjectIdOrHexString(lessonId))
        {
            return res.status(400).json({
                error: "Invalid course or lesson ID"
            });
        }

        if (typeof completed !== "boolean")
        {
            return res.status(400).json({
                error: "completed must be a boolean"
            });
        }

        const result = await Course.updateOne(
            {
                _id: courseId,
                createdBy: req.auth.payload.sub,
                "modules.lessons._id": lessonId
            },
            {
                $set: {
                    "modules.$[].lessons.$[lesson].completed": completed
                }
            },
            {
                arrayFilters: [
                    { "lesson._id": lessonId }
                ]
            }
        );

        if (result.matchedCount === 0)
        {
            return res.status(404).json({
                error: "Course or lesson not found"
            });
        }

        return res.status(200).json({
            lessonId,
            completed
        });
    }
    catch (error)
    {
        console.error(error.name, error.message);

        return res.status(500).json({
            error: "Unable to update lesson completion."
        });
    }
}