import { useRef } from 'react';
import { Link } from 'react-router-dom';
function CourseCard({ course, onDelete, busy, deleting })
{
    const dialogRef = useRef(null);
    return (
        <article
            className="relative isolate flex flex-col min-h-64 p-7
               bg-[#170F2B]/70 backdrop-blur-md
               border border-white/20 rounded-3xl
               shadow-xl text-white"
        >

            <div className="flex items-center justify-between">

                <span
                    className="px-3 py-1 rounded-full
                               bg-pink-300/15 text-pink-200
                               text-sm font-medium"
                >
                    {course.level}
                </span>

                <details className="relative z-10" name="course-actions">

                    <summary
                        aria-label={`Actions for ${course.title}`}
                        className="list-none cursor-pointer
                                   text-2xl px-3 py-1 rounded-full
                                   hover:bg-white/15 transition-colors"
                    >
                        ⋯
                    </summary>

                    <button
                        type="button"
                        disabled={busy}
                        onClick={(e) =>
                        {
                            const menu = e.currentTarget.closest("details");
                            menu.open = false;
                            menu.querySelector("summary").focus();
                            dialogRef.current.showModal();
                        }}
                        className="absolute right-0 mt-2 z-10
                                   bg-[#170F2B] border border-white/15
                                   text-rose-300 rounded-xl
                                   px-6 py-3 shadow-xl
                                   hover:bg-rose-950
                                   cursor-pointer transition-colors
                                   disabled:opacity-50
                                   disabled:cursor-not-allowed"
                    >
                        Delete
                    </button>

                </details>

            </div>

            <h2 className="mt-5 text-2xl font-serif font-semibold">

                <Link
                    to={`/courses/${course._id}`}
                    className="after:absolute after:inset-0 after:rounded-3xl
                   hover:text-pink-200 focus-visible:underline"
                >
                    {course.title}
                </Link>

            </h2>

            <p className="mt-3 text-gray-200 leading-relaxed line-clamp-3">
                {course.description}
            </p>

            <div className="mt-auto pt-6 text-sm text-gray-300">

                {deleting ? (
                    <span role="status" className="text-rose-300">
                        Deleting...
                    </span>
                ) : (
                    new Date(course.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric"
                    })
                )}

            </div>
            <dialog
                ref={dialogRef}
                aria-labelledby={`delete-title-${course._id}`}
                className="fixed m-auto w-[90%] max-w-md
               bg-[#170F2B]/90 backdrop-blur-xl
               border border-white/20 rounded-3xl
               p-8 text-white text-center shadow-2xl
               backdrop:bg-black/50 backdrop:backdrop-blur-sm"
            >

                <h2
                    id={`delete-title-${course._id}`}
                    className="text-3xl font-serif font-semibold"
                >
                    Delete Course?
                </h2>

                <p className="mt-5 text-lg font-medium text-pink-200">
                    {course.title}
                </p>

                <p className="mt-3 text-gray-300">
                    This course and all its lessons will be permanently deleted.
                </p>

                <p className="mt-2 text-sm text-rose-300">
                    This cannot be undone.
                </p>

                <div className="flex justify-center gap-4 mt-8">

                    <button
                        autoFocus
                        onClick={() => dialogRef.current.close()}
                        className="px-6 py-2.5 rounded-xl
                       border border-white/20
                       hover:bg-white/10
                       transition-colors cursor-pointer"
                    >
                        Cancel
                    </button>

                    <button
                        disabled={busy}
                        onClick={() =>
                        {
                            dialogRef.current.close();
                            onDelete(course);
                        }}
                        className="px-6 py-2.5 rounded-xl
                       bg-[#E89CB7] text-[#170F2B]
                       font-semibold hover:bg-pink-200
                       transition-colors cursor-pointer
                       disabled:opacity-50"
                    >
                        Delete
                    </button>

                </div>

            </dialog>

        </article>
    );
}

// confirmation box asthetic pending

export default CourseCard;