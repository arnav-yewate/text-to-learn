import { z } from "zod";

const nonEmptyString = z.string().trim().min(1);

const moduleSchema = z.object(
    {
        title: nonEmptyString,
        objective: nonEmptyString,
        lessons: z.array(nonEmptyString).min(3).max(5)
    }
);

export const courseSchema = z.object(
    {
        title: nonEmptyString,
        description: nonEmptyString,
        level: z.enum([
            "Beginner",
            "Intermediate",
            "Advanced"
        ]),        
        prerequisites: z.array(nonEmptyString).max(5),
        modules: z.array(moduleSchema).min(3).max(6)

    }

);

export const courseResponseSchema = z.discriminatedUnion(
    "valid",
    [
        z.strictObject(
            {
                valid: z.literal(false)
            }
        ),
        z.strictObject(
            {
                valid: z.literal(true),
                course: courseSchema
            }
        )
    ]
)


const mcqSchema = z.strictObject({
    question: nonEmptyString,

    options: z.array(nonEmptyString).length(4),

    answer: z.int().min(0).max(3),

    explanation: nonEmptyString
});

const readingSchema = z.strictObject({
    title: nonEmptyString,

    url: z.httpUrl().optional()
});

export const lessonResponseSchema = z.strictObject({
    objectives: z.array(nonEmptyString).min(2).max(4),

    keyTopics: z.array(nonEmptyString).min(3).max(6),

    content: nonEmptyString,

    summary: nonEmptyString,

    video: z.strictObject({
        query: nonEmptyString
    }),

    mcqs: z.array(mcqSchema).min(4).max(5),

    readings: z.array(readingSchema).min(1).max(3)
});
