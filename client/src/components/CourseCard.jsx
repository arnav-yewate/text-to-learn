function CourseCard({ course })
{
    return (
        <article
            className="flex flex-col min-h-64 p-7
                       bg-[#170F2B]/70 backdrop-blur-md
                       border border-white/20 rounded-3xl
                       shadow-xl text-white"
        >

            <span
                className="self-start px-3 py-1 rounded-full
                           bg-pink-300/15 text-pink-200
                           text-sm font-medium"
            >
                {course.level}
            </span>

            <h2 className="mt-5 text-2xl font-serif font-semibold">
                {course.title}
            </h2>

            <p className="mt-3 text-gray-200 leading-relaxed line-clamp-3">
                {course.description}
            </p>

            <div className="mt-auto pt-6 text-sm text-gray-300">

                {new Date(course.createdAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                })}

            </div>

        </article>
    );
}

export default CourseCard;