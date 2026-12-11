import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
    const { session, logout } = useAuth();

    function navClass({ isActive }: { isActive: boolean }) {
        return isActive
            ? "rounded-md bg-slate-700 px-3 py-2 text-white"
            : "rounded-md px-3 py-2 text-slate-200 hover:bg-slate-700";
    }

    return (
        <header className="bg-slate-900 text-white">
            <div className="mx-auto flex max-w-7xl flex-wrap
                items-center justify-between gap-4 px-5 py-4">

                <Link to="/" className="text-xl font-bold">
                    EventHub
                </Link>

                <nav className="flex flex-wrap items-center
                    gap-2 text-sm">

                    {session ? (
                        <>
                            <NavLink to="/events" className={navClass}>
                                Events
                            </NavLink>

                            <NavLink to="/bookings" className={navClass}>
                                My Bookings
                            </NavLink>

                            {session.user.role === "ADMIN" && (
                                <NavLink to="/admin" className={navClass}>
                                    Admin
                                </NavLink>
                            )}

                            <span className="px-2 text-slate-300">
                                {session.user.name}
                            </span>

                            <button
                                onClick={logout}
                                className="rounded-lg border
                                    border-slate-500 px-3 py-2
                                    hover:bg-slate-700"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/login" className={navClass}>
                                Login
                            </NavLink>

                            <NavLink to="/register" className={navClass}>
                                Register
                            </NavLink>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}
