export function buildLessonContext(course, lessonId)
{
    const targetId = String(lessonId).toLowerCase();

    const lessons = course.modules.flatMap(module =>
        module.lessons.map(lesson => ({ module, lesson }))
    );

    const index = lessons.findIndex(
        ({ lesson }) => String(lesson._id) === targetId
    );

    if (index === -1) return null;

    const { module, lesson } = lessons[index];
    const titles = lessons.map(({ lesson }) => lesson.title);

    return {
        originalPrompt: course.originalPrompt,
        courseTitle: course.title,
        level: course.level,
        prerequisites: course.prerequisites,

        moduleTitle: module.title,
        moduleObjective: module.objective,
        lessonTitle: lesson.title,

        earlierLessons: titles.slice(0, index),
        upcomingLessons: titles.slice(index + 1)
    };
}