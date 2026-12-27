import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import Loader from '../components/Loader';
import Navbar from '../components/Navbar';
import CourseCard from '../components/CourseCard';
import { getCourses, deleteCourse } from '../utils/api';
import background from '../assets/bb.png';

function Courses()
{
    const {
        isAuthenticated,
        isLoading,
        error,
        getAccessTokenSilently
    } = useAuth0();

    const [courses, setCourses] = useState([]);
    const [nextCursor, setNextCursor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState("");
    const [retry, setRetry] = useState(0);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() =>
    {
        if (!isAuthenticated) return;

        const controller = new AbortController();

        async function fetchCourses()
        {
            setLoading(true);
            setFetchError("");

            try
            {
                const token = await getAccessTokenSilently();

                const data = await getCourses(
                    token,
                    null,
                    controller.signal
                );

                if (controller.signal.aborted) return;

                setCourses(data.courses);
                setNextCursor(data.nextCursor);
            }
            catch
            {
                if (!controller.signal.aborted)
                {
                    setFetchError("Unable to load your courses.");
                }
            }
            finally
            {
                if (!controller.signal.aborted)
                {
                    setLoading(false);
                }
            }
        }

        fetchCourses();

        return () => controller.abort();

    }, [isAuthenticated, getAccessTokenSilently, retry]);


    async function loadMore()
    {
        if (!nextCursor || loading) return;

        setLoading(true);
        setFetchError("");

        try
        {
            const token = await getAccessTokenSilently();
            const data = await getCourses(token, nextCursor);

            setCourses(prev => [...prev, ...data.courses]);

            setNextCursor(data.nextCursor);
        }
        catch
        {
            setFetchError("Unable to load more courses.");
        }
        finally
        {
            setLoading(false);
        }
    }
    async function handleDelete(course)
    {
        if (loading || deletingId) return;

        setDeletingId(course._id);
        setFetchError("");

        try
        {
            const token = await getAccessTokenSilently();

            await deleteCourse(token, course._id);

            setCourses(prev =>
                prev.filter(c => c._id !== course._id)
            );

            if (courses.length === 1 && nextCursor)
            {
                setLoading(true);
                setRetry(prev => prev + 1);
            }
        }
        catch
        {
            setFetchError("Unable to delete course. Please try again.");
        }
        finally
        {
            setDeletingId(null);
        }
    }


    if (isLoading)
        return (
            <div
                className="min-h-dvh bg-cover bg-center flex
                       items-center justify-center"
                style={{ backgroundImage: `url(${background})` }}
            >
                <Loader message="Entering Soul Society..." />
            </div>
        );

    if (error)
        return <div>{error.message}</div>;

    if (!isAuthenticated)
        return <Navigate to="/login" replace />;


    return (
        <div
            className="min-h-dvh bg-cover bg-center bg-fixed
                       bg-no-repeat text-white"
            style={{ backgroundImage: `url(${background})` }}
        >

            <Navbar />

            <main className="mx-auto max-w-6xl px-6 py-10">

                {/* Initial loading */}

                {loading && courses.length === 0 && (
                    <Loader message="Retrieving your courses..." />
                )}


                {/* Empty state */}

                {!loading && !fetchError && courses.length === 0 && (
                    <div className="flex flex-col items-center
                                    justify-center min-h-[65vh] gap-6">

                        <h1 className="text-4xl font-serif font-semibold
                                       text-center text-[#FFF5E9]
                                       text-shadow-[0_2px_8px_#170F2B]">
                            Your journey begins here.
                        </h1>

                        <Link
                            to="/"
                            className="bg-[#170F2B]/80 backdrop-blur-md
                                       border border-white/20
                                       px-7 py-4 rounded-2xl
                                       hover:bg-[#170F2B]
                                       transition-colors"
                        >
                            Generate a Course
                        </Link>

                    </div>
                )}


                {/* Course library */}

                {courses.length > 0 && (
                    <>
                        <div className="flex items-center justify-between
                                        gap-4 mb-8">

                            <h1 className="text-3xl md:text-4xl font-serif
                                           font-semibold text-[#FFF5E9]
                                           text-shadow-[0_2px_8px_#170F2B]">
                                My Courses
                            </h1>

                            <Link
                                to="/"
                                className="bg-[#170F2B]/80 backdrop-blur-md
                                           border border-white/20
                                           px-5 py-3 rounded-xl
                                           hover:bg-[#170F2B]
                                           transition-colors"
                            >
                                + Generate Course
                            </Link>

                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            {courses.map(course => (
                                <CourseCard
                                    key={course._id}
                                    course={course}
                                    onDelete={handleDelete}
                                    busy={loading || !!deletingId}
                                    deleting={deletingId === course._id}
                                />
                            ))}

                        </div>

                        {nextCursor && (
                            <div className="flex justify-center mt-8">

                                <button
                                    onClick={loadMore}
                                    disabled={loading || !!deletingId}
                                    className="bg-[#170F2B]/80 backdrop-blur-md
                                               border border-white/20
                                               px-7 py-3 rounded-xl
                                               cursor-pointer
                                               hover:bg-[#170F2B]
                                               disabled:opacity-60"
                                >
                                    {loading ? "Loading..." : "Load More ↓"}
                                </button>

                            </div>
                        )}
                    </>
                )}


                {/* Error state */}

                {fetchError && (
                    <div className="flex flex-col items-center mt-8 gap-4">

                        <p
                            role="alert"
                            className="bg-[#170F2B]/90 text-[#FFB4BD]
                                       px-5 py-3 rounded-xl"
                        >
                            {fetchError}
                        </p>

                        {courses.length === 0 && (
                            <button
                                onClick={() => setRetry(prev => prev + 1)}
                                className="bg-[#170F2B]/80 px-5 py-2
                                           rounded-xl cursor-pointer"
                            >
                                Try Again
                            </button>
                        )}

                    </div>
                )}

            </main>

        </div>
    );
}

export default Courses;