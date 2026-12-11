import {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode
} from "react";

import { AuthSession } from "../types";
import { api, SESSION_KEY } from "../api";

interface AuthContextValue {
    session: AuthSession | null;

    login: (
        email: string,
        password: string
    ) => Promise<void>;

    logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(
    null
);

function readSession(): AuthSession | null {
    try {
        const raw = sessionStorage.getItem(SESSION_KEY);

        if (!raw) {
            return null;
        }

        const session = JSON.parse(raw) as AuthSession;

        if (
            typeof session.token !== "string" ||
            !session.user ||
            typeof session.user.id !== "string" ||
            !["USER", "ADMIN"].includes(session.user.role)
        ) {
            sessionStorage.removeItem(SESSION_KEY);
            return null;
        }

        return session;
    } catch {
        sessionStorage.removeItem(SESSION_KEY);
        return null;
    }
}

export function AuthProvider({
    children
}: {
    children: ReactNode;
}) {
    const [session, setSession] = useState<AuthSession | null>(
        readSession
    );

    function logout() {
        sessionStorage.removeItem(SESSION_KEY);
        setSession(null);
    }

    async function login(email: string, password: string) {
        const result = await api.login({ email, password });

        sessionStorage.setItem(
            SESSION_KEY,
            JSON.stringify(result)
        );

        setSession(result);
    }

    useEffect(() => {
        window.addEventListener("auth-expired", logout);

        return () => {
            window.removeEventListener("auth-expired", logout);
        };
    }, []);

    return (
        <AuthContext.Provider value={{ session, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("AuthProvider is missing");
    }

    return context;
}
