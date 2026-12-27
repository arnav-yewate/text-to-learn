import { useAuth0 } from '@auth0/auth0-react';
import { NavLink } from 'react-router-dom';


function Navbar({ minimal = false })
{
    const { user, logout } = useAuth0();

    return (
        <nav
            className="flex items-center gap-4 md:gap-10
                       px-4 md:px-10 py-5
                       bg-linear-to-b from-black/70 via-black/35
                       to-transparent text-white"
        >

            <NavLink to="/" className="flex items-center gap-3">

                {!minimal && (
                    <span className="text-2xl">
                        💖
                    </span>
                )}

                <span
                    className="text-2xl md:text-3xl font-serif
                               font-semibold tracking-wide"
                >
                    Text to Learn
                </span>

            </NavLink>


            {!minimal && (
                <>
                    <NavLink
                        to="/"
                        className={({ isActive }) =>
                            `text-xl font-medium ${
                                isActive
                                    ? "text-pink-300"
                                    : "hover:text-pink-300"
                            }`
                        }
                    >
                        Home
                    </NavLink>

                    <NavLink
                        to="/courses"
                        className={({ isActive }) =>
                            `text-xl font-medium ${
                                isActive
                                    ? "text-pink-300"
                                    : "hover:text-pink-300"
                            }`
                        }
                    >
                        Courses
                    </NavLink>
                </>
            )}


            <details className="relative ml-auto z-20">

                <summary className="list-none cursor-pointer">

                    <img
                        src={user?.picture}
                        alt="Profile"
                        className="size-10 rounded-full object-cover
                                   border-2 border-pink-300"
                    />

                </summary>

                <div
                    className="absolute right-0 mt-3 w-48
                               bg-[#170F2B] rounded-xl p-4 shadow-lg"
                >

                    <p className="truncate mb-3 text-sm">
                        {user?.name}
                    </p>

                    <button
                        onClick={() => logout({
                            logoutParams: {
                                returnTo: window.location.origin
                            }
                        })}
                        className="text-pink-300 hover:text-pink-100
                                   cursor-pointer"
                    >
                        Log Out
                    </button>

                </div>

            </details>

        </nav>
    );
}

export default Navbar;