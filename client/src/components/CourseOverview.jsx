import { Link } from 'react-router-dom';


function calculateProgress(lessons)
{
    const completed = lessons.filter(lesson => lesson.completed).length;

    const percent = lessons.length
        ? Math.round((completed / lessons.length) * 100)
        : 0;

    return { completed, percent };
}


function ProgressBar({ value, label })
{
    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuenow={value}
            className="h-1.5 overflow-hidden rounded-full bg-white/15"
        >
            <div
                className="h-full bg-pink-300 transition-all duration-300"
                style={{ width: `${value}%` }}
            />
        </div>
    );
}


function CourseOverview({ course })
{
    const lessons = course.modules.flatMap(module => module.lessons);

    const { completed, percent } = calculateProgress(lessons);

    const nextLesson = lessons.find(lesson => !lesson.completed)
        ?? lessons[0];

    const action = completed === 0
        ? "Start Learning"
        : completed === lessons.length
            ? "Review Course"
            : "Continue Learning";


    function lessonUrl(lessonId)
    {
        return `/courses/${course._id}/lessons/${lessonId}`;
    }


    return (
        <section className="mt-8 space-y-5">

            {/* Course information */}

            <header
                className="bg-[#170F2B]/80 backdrop-blur-md
                           border border-white/15 rounded-2xl
                           p-6 md:p-8 shadow-xl"
            >

                <h1 className="text-3xl md:text-4xl font-serif font-semibold">
                    {course.title}
                </h1>

                <p className="mt-5 text-gray-200 leading-relaxed">
                    {course.description}
                </p>

                <div className="flex flex-wrap gap-5 mt-6 text-pink-200">

                    <span>{course.level}</span>

                    <span>{course.modules.length} Modules</span>

                    <span>{lessons.length} Lessons</span>

                    <span>{completed} Completed</span>

                </div>


                {/* Prerequisites */}

                {course.prerequisites.length > 0 && (

                    <div className="mt-6">

                        <h2 className="font-medium mb-3">
                            Prerequisites
                        </h2>

                        <div className="flex flex-wrap gap-2">

                            {course.prerequisites.map((item, index) => (

                                <span
                                    key={index}
                                    className="bg-white/10 px-3 py-1
                                               rounded-full text-sm text-gray-200"
                                >
                                    {item}
                                </span>

                            ))}

                        </div>

                    </div>

                )}


                {/* Continue Learning */}

                {nextLesson && (

                    <Link
                        to={lessonUrl(nextLesson._id)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block mt-7 rounded-xl overflow-hidden
                                   bg-pink-300/15 hover:bg-pink-300/25
                                   transition-colors"
                    >

                        <div className="flex items-center justify-between
                                        gap-3 px-5 py-4">

                            <span className="font-semibold">
                                {action} ↗
                            </span>

                            <span className="text-pink-200 font-medium">
                                {percent}% Complete
                            </span>

                        </div>

                        <ProgressBar
                            value={percent}
                            label="Course progress"
                        />

                    </Link>

                )}

            </header>


            {/* Modules */}

            <h2 className="text-3xl font-serif font-semibold
                           pt-4 text-shadow-lg">
                Modules
            </h2>


            {course.modules.map((module, index) =>
            {
                const stats = calculateProgress(module.lessons);

                return (
                    <details
                        key={module._id}
                        className="group bg-[#170F2B]/80
                                   backdrop-blur-md border border-white/15
                                   rounded-2xl overflow-hidden"
                    >

                        {/* Module header */}

                        <summary
                            className="cursor-pointer list-none
                                       hover:bg-white/5 transition-colors"
                        >

                            <div className="flex items-center justify-between
                                            gap-4 px-6 py-5">

                                <div>

                                    <p className="text-sm text-pink-200">
                                        Module {index + 1} · {stats.percent}% Completed
                                    </p>

                                    <h3 className="mt-2 text-xl font-semibold">
                                        {module.title}
                                    </h3>

                                </div>

                                <div className="flex items-center gap-5 shrink-0">

                                    <span className="text-gray-300 text-sm">
                                        {stats.completed}/{module.lessons.length}
                                    </span>

                                    <span
                                        className="text-xl transition-transform
                                                   duration-200 group-open:rotate-180"
                                    >
                                        ⌄
                                    </span>

                                </div>

                            </div>

                            <ProgressBar
                                value={stats.percent}
                                label={module.title}
                            />

                        </summary>


                        {/* Module objective */}

                        <p className="px-6 py-5 text-gray-300 leading-relaxed">
                            {module.objective}
                        </p>


                        {/* Lessons */}

                        <ol>

                            {module.lessons.map((lesson, lessonIndex) => (

                                <li key={lesson._id}>

                                    <Link
                                        to={lessonUrl(lesson._id)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-4
                                                   px-6 py-5 border-t border-white/10
                                                   hover:bg-white/10 transition-colors"
                                    >

                                        <span className="text-gray-400 text-sm">
                                            {String(lessonIndex + 1).padStart(2, "0")}
                                        </span>

                                        <span className="flex-1 font-medium">
                                            {lesson.title}
                                        </span>

                                        {lesson.completed && (

                                            <span className="text-emerald-300 text-sm">
                                                ✓ Completed
                                            </span>

                                        )}

                                        <span className="text-pink-200">
                                            ↗
                                        </span>

                                    </Link>

                                </li>

                            ))}

                        </ol>

                    </details>
                );
            })}

        </section>
    );
}

export default CourseOverview;