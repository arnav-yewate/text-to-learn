import { useAuth0 } from '@auth0/auth0-react';
import { Navigate } from 'react-router-dom';
import background from '../assets/login-bg.jpg';

function Login()
{
    const { loginWithRedirect, isAuthenticated, isLoading } = useAuth0();

    if (isLoading)
        return <div>Loading...</div>;

    if (isAuthenticated)
        return <Navigate to="/" replace />;

    return (
        <main
            className="min-h-dvh flex items-center justify-center bg-cover bg-center px-4"
            style={{ backgroundImage: `url(${background})` }}
        >
            <title>Bankai?</title>
            <div className="w-full max-w-sm rounded-2xl border border-white/15
                            bg-black/50 backdrop-blur-sm p-14 text-center">

                <h1 className="text-5xl font-semibold text-white">
                    Hiiii
                </h1>

                <p className="mt-4 text-3xl text-gray-400">
                    Welcome to Soul Society
                </p>

                <button
                    onClick={() => loginWithRedirect()}
                    className="mt-8 w-full rounded-xl bg-[#D4A0BC] py-3
                               font-semibold text-black hover:bg-[#E5B8CF]
                               transition-colors cursor-pointer"
                >
                    Log In
                </button>

            </div>
        </main>
    );
}

export default Login;