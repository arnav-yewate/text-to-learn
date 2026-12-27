import { useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { Link, Navigate, useParams } from 'react-router-dom';

import {
    getCourseById,
    getLesson,
    updateLessonCompletion
} from '../utils/api';

import Navbar from '../components/Navbar';
import Loader from '../components/Loader';
import background from '../assets/bb.png';


export default function Lesson()
{
    const { courseId, lessonId } = useParams();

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

            <div className="min-h-dvh bg-black/50 backdrop-blur-md">

                <Navbar minimal />

                <main className="mx-auto max-w-3xl px-4 py-8">

                    <Reader
                        key={`${courseId}/${lessonId}`}
                        courseId={courseId}
                        lessonId={lessonId}
                    />

                </main>

            </div>

        </div>
    );
}


function Reader({ courseId, lessonId })
{
    const { getAccessTokenSilently } = useAuth0();

    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);
    const [saving, setSaving] = useState(false);


    useEffect(() =>
    {
        const controller = new AbortController();
        const { signal } = controller;

        window.scrollTo(0, 0);


        async function load()
        {
            try
            {
                const token = await getAccessTokenSilently();

                if (signal.aborted) return;

                const [course, lesson] = await Promise.all([
                    getCourseById(token, courseId, signal),
                    getLesson(token, courseId, lessonId, signal)
                ]);

                if (signal.aborted) return;


                const lessons = course?.modules.flatMap(
                    module => module.lessons
                ) ?? [];

                const index = lessons.findIndex(
                    lesson => lesson._id === lessonId
                );


                if (index === -1)
                {
                    throw new Error("Lesson unavailable.");
                }


                setData({
                    lesson,
                    lessons,
                    index,
                    completed: lessons[index].completed
                });

            }
            catch
            {
                if (!signal.aborted)
                {
                    setError("Unable to load this lesson.");
                }
            }
        }


        load();

        return () => controller.abort();

    }, [courseId, lessonId, getAccessTokenSilently, retry]);


    async function toggleCompletion()
    {
        if (saving) return;

        setSaving(true);
        setError("");

        try
        {
            const token = await getAccessTokenSilently();

            const { completed } = await updateLessonCompletion(
                token,
                courseId,
                lessonId,
                !data.completed
            );

            setData(prev => ({
                ...prev,
                completed
            }));
        }
        catch
        {
            setError("Could not save progress. Please try again.");
        }
        finally
        {
            setSaving(false);
        }
    }


    if (!data && !error)
    {
        return <Loader message="Preparing your lesson..." />;
    }


    if (!data)
    {
        return (
            <div
                role="alert"
                className="rounded-xl bg-black/80 p-5"
            >

                {error}

                <button
                    className="ml-4 underline cursor-pointer"
                    onClick={() =>
                    {
                        setError("");
                        setRetry(n => n + 1);
                    }}
                >
                    Try again
                </button>

                <Link
                    className="ml-4 underline"
                    to={`/courses/${courseId}`}
                >
                    Course
                </Link>

            </div>
        );
    }


    const { lesson, lessons, index, completed } = data;

    const previous = lessons[index - 1];
    const next = lessons[index + 1];

    const path = `/courses/${courseId}/lessons`;


    return (
        <article
            className="space-y-6 rounded-2xl bg-[#170F2B]/90
                       p-6 md:p-10"
        >

            {/* Lesson header */}

            <p className="text-pink-200">
                Lesson {index + 1} of {lessons.length}
            </p>

            <h1 className="font-serif text-3xl font-semibold">
                {lessons[index].title}
            </h1>


            {/* Learning objectives */}

            <h2 className="text-xl font-semibold">
                Learning objectives
            </h2>

            <ul className="list-disc space-y-2 pl-5">

                {lesson.objectives.map((text, i) => (

                    <li key={i}>
                        {text}
                    </li>

                ))}

            </ul>


            {/* Key topics */}

            <div className="flex flex-wrap gap-2">

                {lesson.keyTopics.map((topic, i) => (

                    <span
                        key={i}
                        className="rounded-full bg-white/10
                                   px-3 py-1 text-pink-200"
                    >
                        {topic}
                    </span>

                ))}

            </div>


            {/* Lesson content */}

            <div className="whitespace-pre-wrap wrap-anywhere leading-8">
                {lesson.content}
            </div>


            {/* Simplified summary */}

            <h2 className="text-xl font-semibold">
                Summary
            </h2>

            <p className="leading-7">
                {lesson.summary}
            </p>


            {/* Completion tracking */}

            <button
                disabled={saving}
                onClick={toggleCompletion}
                className="cursor-pointer rounded-xl
                           bg-pink-300 px-5 py-3
                           font-semibold text-slate-950
                           disabled:opacity-50"
            >
                {saving
                    ? "Saving..."
                    : completed
                        ? "Mark incomplete"
                        : "Mark complete"}
            </button>


            {error && (
                <p role="alert" className="text-rose-200">
                    {error}
                </p>
            )}


            {/* Lesson navigation */}

            <nav
                className="flex border-t border-white/15
                           pt-5 text-pink-200"
            >

                {previous && (

                    <Link to={`${path}/${previous._id}`}>
                        ← Previous
                    </Link>

                )}

                <Link
                    className="ml-auto"
                    to={next
                        ? `${path}/${next._id}`
                        : `/courses/${courseId}`
                    }
                >
                    {next ? "Next →" : "Course overview"}
                </Link>

            </nav>

        </article>
    );
}