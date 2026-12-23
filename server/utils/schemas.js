import { object, z } from "zod";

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
        tags: z.array(nonEmptyString).min(3).max(5),
        prerequisites: z.array(nonEmptyString).max(5),
        learningOutcomes: z.array(nonEmptyString).min(3).max(6),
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

