import { useAuth0 } from '@auth0/auth0-react';
import { Navigate } from 'react-router-dom';
import { generate } from '../utils/api';
import { useState } from 'react';


function Home()
{
    const { user, logout, isAuthenticated, isLoading, error, getAccessTokenSilently } = useAuth0();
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
        catch (err)
        {
            setSubmitError("Something went wrong. Please try again later.");

        }
        finally
        {
            setIsGenerating(false);
        }
    };

    if (isLoading)
        return <div>Loading...</div>;

    if (error)
        return <div>{error.message}</div>;

    if (!isAuthenticated)
        return <Navigate to="/login" replace />;

    return (
        <main>
            <h1>Welcome, {user?.name || user?.email}</h1>
            <hr></hr>

            <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-full max-w-3xl px-4">
                <h2 className="mb-2">What do u want to learn?</h2>

                {submitError && (
                    <p className="mb-2 text-sm text-red-600">{submitError}</p>
                )}

                <form onSubmit={handleSubmit} className="relative">
                    <textarea
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={isGenerating}
                        placeholder="I want to learn dynamic programming, I have solved some problems on CSES and AtCoder"
                        rows={6}
                        className="w-full p-4 pb-14 bg-white border border-gray-300 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-60"

                    />
                    <button
                        type="submit"
                        disabled={!userInput.trim() || isGenerating}
                        className="absolute bottom-4 right-4 px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                        {isGenerating ? "Generating..." : "Send"}
                    </button>
                </form>
            </div>

            <hr></hr>
            <button onClick={() => logout({
                logoutParams: { returnTo: window.location.origin }
            })}>
                Log Out
            </button>
        </main>
    );
}


//notes
// what will happen if someone goes to /generate => App.jsx handles it in react routing?
// checkJwt handles post requests from unauthorized source (through postman and all)


export default Home;