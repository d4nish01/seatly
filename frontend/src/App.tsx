import {
    Navigate,
    Route,
    Routes,
    Link
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import EventsPage from "./pages/EventsPage";
import MyBookingsPage from "./pages/MyBookingsPage";
import AdminPage from "./pages/AdminPage";

export default function App() {
    const { session } = useAuth();

    return (
        <div className="min-h-screen">
            <Navbar />

            <main className="mx-auto max-w-7xl px-5 py-8">
                <Routes>
                    <Route
                        path="/"
                        element={
                            <Navigate
                                to={session ? "/events" : "/login"}
                                replace
                            />
                        }
                    />

                    <Route path="/login" element={<LoginPage />} />

                    <Route
                        path="/register"
                        element={<RegisterPage />}
                    />

                    <Route element={<ProtectedRoute />}>
                        <Route
                            path="/events"
                            element={<EventsPage />}
                        />

                        <Route
                            path="/bookings"
                            element={<MyBookingsPage />}
                        />
                    </Route>

                    <Route
                        element={<ProtectedRoute adminOnly />}
                    >
                        <Route
                            path="/admin"
                            element={<AdminPage />}
                        />
                    </Route>

                    <Route
                        path="*"
                        element={
                            <div className="panel text-center">
                                <h1 className="text-2xl font-bold">
                                    Page not found
                                </h1>

                                <Link to="/" className="btn mt-4">
                                    Return home
                                </Link>
                            </div>
                        }
                    />
                </Routes>
            </main>
        </div>
    );
}
