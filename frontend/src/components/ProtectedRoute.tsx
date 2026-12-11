import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({
    adminOnly = false
}: {
    adminOnly?: boolean;
}) {
    const { session } = useAuth();

    if (!session) {
        return <Navigate to="/login" replace />;
    }

    if (adminOnly && session.user.role !== "ADMIN") {
        return (
            <div className="panel mx-auto max-w-lg text-center">
                <h1 className="text-xl font-bold">
                    Access denied
                </h1>

                <p className="mt-2 text-slate-600">
                    This page requires administrator access.
                </p>
            </div>
        );
    }

    return <Outlet />;
}
