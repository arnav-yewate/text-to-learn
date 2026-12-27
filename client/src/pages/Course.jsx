import { useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Link, Navigate, useParams } from 'react-router-dom';

import { getCourseById } from '../utils/api';
import Navbar from '../components/Navbar';
import Loader from '../components/Loader';
import CourseOverview from '../components/CourseOverview';
import background from '../assets/bb.png';


function Course()
{
    const { courseId } = useParams();

    const {
        isAuthenticated,
        isLoading,
        error
    } = useAuth0();


    if (isLoading)
        return <Loader />;

    if (error)
        return <p role="alert">Unable to verify your session.</p>;

    if (!isAuthenticated)
        return <Navigate to="/login" replace />;


    return (
        <div
            className="min-h-dvh bg-cover bg-center bg-fixed text-white"
            style={{ backgroundImage: `url(${background})` }}
        >

            <div className="min-h-dvh bg-black/25">

                <Navbar />

                <main className="mx-auto max-w-7xl px-5 md:px-10 py-8">

                    <Link
                        to="/courses"
                        className="rounded-xl bg-[#170F2B]/75
                                   backdrop-blur-md px-4 py-2
                                   hover:bg-[#170F2B] transition-colors"
                    >
                        ← My Courses
                    </Link>

                    <CourseDetails
                        key={courseId}
                        courseId={courseId}
                    />

                </main>

            </div>

        </div>
    );
}


function CourseDetails({ courseId })
{
    const { getAccessTokenSilently } = useAuth0();

    const [course, setCourse] = useState(null);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);


    useEffect(() =>
    {
        let controller;

        async function loadCourse()
        {
            controller?.abort();

            controller = new AbortController();

            const { signal } = controller;

            try
            {
                const token = await getAccessTokenSilently();

                if (signal.aborted) return;

                const data = await getCourseById(
                    token,
                    courseId,
                    signal
                );

                if (signal.aborted) return;

                setError("");

                if (data)
                {
                    setCourse(data);
                }
                else
                {
                    setCourse(null);
                    setError("This course is unavailable.");
                }
            }
            catch
            {
                if (!signal.aborted)
                {
                    setError("Unable to load this course.");
                }
            }
        }

        loadCourse();

        window.addEventListener("focus", loadCourse);

        return () =>
        {
            window.removeEventListener("focus", loadCourse);
            controller?.abort();
        };

    }, [courseId, getAccessTokenSilently, retry]);


    if (error && !course)
    {
        return (
            <div
                role="alert"
                className="mt-8 rounded-xl bg-[#170F2B]/85
                           backdrop-blur-md p-5"
            >

                {error}

                <button
                    onClick={() =>
                    {
                        setError("");
                        setRetry(prev => prev + 1);
                    }}
                    className="ml-4 cursor-pointer text-pink-200 underline"
                >
                    Try Again
                </button>

            </div>
        );
    }


    if (!course)
    {
        return <Loader message="Preparing your training..." />;
    }


    return (
        <>
            {error && (
                <p
                    role="alert"
                    className="mt-5 bg-black/80 text-rose-200
                               rounded-xl p-4"
                >
                    Unable to refresh progress. Please try again.
                </p>
            )}

            <CourseOverview course={course} />
        </>
    );
}


export default Course;