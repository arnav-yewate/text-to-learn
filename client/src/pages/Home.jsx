import { useAuth0 } from '@auth0/auth0-react';
import { Navigate } from 'react-router-dom';
import { generate } from '../utils/api';
import { useState } from 'react';
import Navbar from '../components/Navbar';
import background from '../assets/bb.png';
import Loader from '../components/Loader';

function Home()
{
    const { isAuthenticated, isLoading, error, getAccessTokenSilently } = useAuth0();
    const [userInput, setUserInput] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const [courseData, setCourseData] = useState(null);
    const handleKeyDown = (e) =>
    {
        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing)
        {
            e.preventDefault();
            e.currentTarget.form.requestSubmit();
        }
    };

    const handleSubmit = async (e) =>
    {

        e.preventDefault();
        const trimmed = userInput.trim();
        if (!trimmed || isGenerating) return;

        setSubmitError("");
        setIsGenerating(true);

        try
        {
            const token = await getAccessTokenSilently();
            const data = await generate(trimmed, token);
            setCourseData(data);
            setUserInput("");
        }
        catch 
        {
            setSubmitError("Something went wrong. Please try again later.");

        }
        finally
        {
            setIsGenerating(false);
        }
    };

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
            className="min-h-dvh bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${background})` }}
        >
            <Navbar />

            <main className="flex justify-center px-4 pt-[67vh] pb-10">

                <div className="w-full max-w-2xl">

                    <h1 className={`text-center text-[#FFF5E9] text-3xl
                font-serif font-semibold mb-5
                text-shadow-[0_2px_6px_#170F2B,0_0_12px_#170F2B]
                transition-all duration-300
                ${userInput.trim()
                            ? "opacity-0 -translate-y-3"
                            : "opacity-100 translate-y-0"}`}
                    >
                        What does your soul seek?
                    </h1>

                    <form
                        onSubmit={handleSubmit}
                        className="flex items-end gap-3 bg-[#170F2B]/70
                       backdrop-blur-md rounded-3xl
                       border border-white/20 px-5 py-3"
                    >

                        <textarea
                            value={userInput}
                            onChange={(e) => setUserInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            disabled={isGenerating}
                            placeholder="I want to learn dp, i am comfortable with C++ & graphs"
                            rows={1}
                            maxLength={1000}
                            className="flex-1 min-w-0 resize-none bg-transparent
                           text-white placeholder:text-gray-300
                           outline-none py-2 max-h-48 overflow-y-auto
                           [field-sizing:content]"
                        />

                        <button
                            type="submit"
                            disabled={!userInput.trim() || isGenerating}
                            aria-label="Generate course"
                            className="size-10 shrink-0 rounded-full
                           bg-[#E89CB7] text-[#170F2B]
                           text-2xl font-semibold
                           hover:bg-pink-200 cursor-pointer
                           disabled:opacity-50
                           disabled:cursor-not-allowed"
                        >
                            {isGenerating ? "…" : "↑"}
                        </button>

                    </form>

                    {submitError && (
                        <div className="flex justify-center mt-3">
                            <p
                                role="alert"
                                className="bg-[#170F2B]/90 text-[#FFB4BD]
                       backdrop-blur-md rounded-xl
                       border border-rose-300/30
                       px-4 py-2 text-sm font-medium"
                            >
                                {submitError}
                            </p>
                        </div>
                    )}
                    {courseData?.valid === false && (
                        <div className="flex justify-center mt-3">
                            <p
                                role="alert"
                                className="bg-[#170F2B]/90 text-[#FFB4BD]
                       backdrop-blur-md rounded-xl
                       border border-rose-300/30
                       px-4 py-2 text-sm font-medium"
                            >
                                Remember you are buring your tokens!!
                            </p>
                        </div>
                    )}

                    {courseData?.course && (
                        <p className="mt-3 text-center text-green-300">
                            Created {courseData.course.title}
                        </p>
                    )}

                </div>

            </main>
        </div>
    );
}


//notes
// what will happen if someone goes to /generate => App.jsx handles it in react routing?
// checkJwt handles post requests from unauthorized source (through postman and all)


export default Home;