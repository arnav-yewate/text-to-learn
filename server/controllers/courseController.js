import { generateCourse } from "../services/ai.js";
import { ApiError } from "@google/genai";
import Course from "../models/Course.js";
import mongoose from "mongoose";
import Lesson from "../models/Lesson.js";

const PAGE_SIZE = 4;

export async function createCourse(req, res)
{
    try
    {
        const userInput = req.body.prompt;
        const data = await generateCourse(userInput);

        if (!data.valid)
        {
            return res.status(200).json(data);
        }

        const modules = data.course.modules.map(module => ({
            ...module,
            lessons: module.lessons.map(title => ({ title }))
        }));

        const course = await Course.create({
            ...data.course,
            modules,
            createdBy: req.auth.payload.sub,
            originalPrompt: userInput
        });

        return res.status(201).json({
            valid: true,
            course
        });
    }
    catch (error)
    {
        console.error(error.name, error.message);
        if (error.code === "CONTENT_BLOCKED")
        {
            return res.status(422).json(
                {
                    error: "Unable to generate this course. Please rephrase your request."
                }
            );
        }

        if (error.code === "GENERATION_FAILED")
        {
            return res.status(502).json(
                {
                    error: "Unable to generate a complete course, Please try again later."
                }
            );
        }

        if (error.name === "TimeoutError" || error.status === 504 || error.status === 408)
        {
            return res.status(504).json(
                {
                    error: "Course generation timed out, Please try again later."
                }
            );
        }

        if (error instanceof ApiError)
        {
            if (error.status === 429 || error.status >= 500)
            {
                return res.status(503).json(
                    {
                        error: "Course generation is temporarily unavailable. Please try again later."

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

export async function getCourses(req, res)
{
    try
    {
        const { cursor } = req.query;

        const filter = {
            createdBy: req.auth.payload.sub
        };

        if (cursor !== undefined)
        {
            if (typeof cursor !== "string" ||
                !/^\d{13}_[a-f0-9]{24}$/.test(cursor))
            {
                return res.status(400).json({
                    error: "Invalid cursor"
                });
            }

            const [timestamp, id] = cursor.split("_");

            const createdAt = new Date(Number(timestamp));

            filter.$or = [
                { createdAt: { $lt: createdAt } },
                { createdAt, _id: { $lt: id } }
            ];
        }

        const courses = await Course.find(filter)
            .select("title description level createdAt")
            .sort({ createdAt: -1, _id: -1 })
            .limit(PAGE_SIZE + 1)
            .lean();

        const hasMore = courses.length > PAGE_SIZE;

        if (hasMore)
        {
            courses.pop();
        }

        const last = courses.at(-1);

        const nextCursor = hasMore
            ? `${last.createdAt.getTime()}_${last._id}`
            : null;

        return res.status(200).json({
            courses,
            hasMore,
            nextCursor
        });
    }
    catch (error)
    {
        console.error(error.name, error.message);

        return res.status(500).json({
            error: "Unable to fetch courses."
        });
    }
}

export async function getCourseById(req, res)
{
    try
    {
        const { courseId } = req.params;

        if (!mongoose.isObjectIdOrHexString(courseId))
        {
            return res.status(400).json({
                error: "Invalid course ID"
            });
        }

        const course = await Course.findOne({
            _id: courseId,
            createdBy: req.auth.payload.sub
        })
            .select("title description level prerequisites modules createdAt")
            .lean();

        if (!course)
        {
            return res.status(404).json({
                error: "Course not found"
            });
        }

        return res.status(200).json({ course });
    }
    catch (error)
    {
        console.error(error.name, error.message);

        return res.status(500).json({
            error: "Unable to fetch course."
        });
    }
}

export async function deleteCourse(req, res)
{
    try
    {
        const { courseId } = req.params;

        if (!mongoose.isObjectIdOrHexString(courseId))
        {
            return res.status(400).json({
                error: "Invalid course ID"
            });
        }
        // session is important for atomicity
        const deleted = await mongoose.connection.transaction(
            async (session) =>
            {
                const result = await Course.deleteOne(
                    {
                        _id: courseId,
                        createdBy: req.auth.payload.sub
                    },
                    { session }
                );

                if (result.deletedCount === 0)
                {
                    return false;
                }

                await Lesson.deleteMany(
                    { courseId },
                    { session }
                );

                return true;
            }
        );

        if (!deleted)
        {
            return res.status(404).json({
                error: "Course not found"
            });
        }

        return res.status(204).end();
    }
    catch (error)
    {
        console.error(error.name, error.message);

        return res.status(500).json({
            error: "Unable to delete course."
        });
    }
}