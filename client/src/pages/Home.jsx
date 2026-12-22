import { useAuth0 } from '@auth0/auth0-react';
import { Navigate } from 'react-router-dom';

function Home()
{
    const { user, logout, isAuthenticated, isLoading, error } = useAuth0();

    if (isLoading)
        return <div>Loading...</div>;

    if (error)
        return <div>{error.message}</div>;

    if (!isAuthenticated)
        return <Navigate to="/login" replace />;

    return (
        <main>
            <h1>Welcome, {user?.name || user?.email}</h1>

            <button onClick={() => logout({
                logoutParams: { returnTo: window.location.origin }
            })}>
                Log Out
            </button>
        </main>
    );
}

export default Home;