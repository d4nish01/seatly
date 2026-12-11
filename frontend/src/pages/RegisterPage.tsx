import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../utils";

export default function RegisterPage() {
    const navigate = useNavigate();
    const { session } = useAuth();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    if (session) {
        return <Navigate to="/events" replace />;
    }

    async function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setLoading(true);

        try {
            await api.register({ name, email, password });
            navigate("/login", { replace: true });
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="panel mx-auto mt-12 max-w-md">
            <h1 className="text-2xl font-bold">
                Create an account
            </h1>

            <p className="mt-2 text-slate-500">
                Register to start booking events.
            </p>

            <form onSubmit={submit} className="mt-6 space-y-4">
                {error && (
                    <div role="alert" className="error">
                        {error}
                    </div>
                )}

                <label>
                    Full name
                    <input
                        className="field"
                        value={name}
                        autoComplete="name"
                        maxLength={100}
                        onChange={e => setName(e.target.value)}
                        required
                    />
                </label>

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
                        autoComplete="new-password"
                        minLength={8}
                        maxLength={128}
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />
                </label>

                <label>
                    Confirm password
                    <input
                        className="field"
                        type="password"
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={e => {
                            setConfirmPassword(e.target.value);
                        }}
                        required
                    />
                </label>

                <button className="btn w-full" disabled={loading}>
                    {loading ? "Registering..." : "Register"}
                </button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-600">
                Already registered?{" "}
                <Link
                    to="/login"
                    className="font-medium text-blue-600"
                >
                    Login
                </Link>
            </p>
        </section>
    );
}
