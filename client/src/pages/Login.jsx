import { useAuth0 } from '@auth0/auth0-react';
import { Navigate } from 'react-router-dom';

function Login()
{
    const { loginWithRedirect, isAuthenticated, isLoading } =useAuth0();

    if(isLoading)
    {
        return <div>Loading...</div>;
    }

    if(isAuthenticated)
    {
        return <Navigate to="/" replace />;
    }

    return(
        <main>
            <h1> Text to learn </h1>
            <button onClick={()=> loginWithRedirect()}>
                Log In
            </button>
        </main>
    );
}

export default Login;