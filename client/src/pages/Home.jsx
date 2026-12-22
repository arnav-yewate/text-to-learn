import { useAuth0 } from '@auth0/auth0-react';
import { Navigate } from 'react-router-dom';
import { checkPrivate } from '../utils/api';

function Home()
{
    const { user, logout, isAuthenticated, isLoading, error, getAccessTokenSilently } = useAuth0();

    async function testApi(){

        try
        {
            const token = await getAccessTokenSilently();
            const data = await checkPrivate(token);
            console.log(data);
        }
        catch (err)
        {
            console.error(err);
        }
    }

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
            <hr></hr>
            <button onClick={testApi}>Test API</button>
        </main>
    );
}



export default Home;