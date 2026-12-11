import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../utils";

export default function LoginPage() {
    const { session, login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    if (session) {
        return <Navigate to="/events" replace />;
    }

    async function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await login(email, password);
            navigate("/events", { replace: true });
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="panel mx-auto mt-12 max-w-md">
            <h1 className="text-2xl font-bold">Welcome back</h1>

            <p className="mt-2 text-slate-500">
                Sign in to discover events and manage bookings.
            </p>

            <form onSubmit={submit} className="mt-6 space-y-4">
                {error && (
                    <div role="alert" className="error">
                        {error}
                    </div>
                )}

                <label>
                    Email
                    <input
                        className="field"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                    />
                </label>

                <label>
                    Password
                    <input
                        className="field"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />
                </label>

                <button
                    className="btn w-full"
                    disabled={loading}
                >
                    {loading ? "Signing in..." : "Login"}
                </button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-600">
                New to EventHub?{" "}
                <Link
                    to="/register"
                    className="font-medium text-blue-600"
                >
                    Create an account
                </Link>
            </p>
        </section>
    );
}
