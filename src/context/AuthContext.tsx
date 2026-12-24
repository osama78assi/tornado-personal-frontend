import { createContext, useContext, useEffect, useState } from "react";

import { getMe, logout as apiLogout } from "../api/auth";
import type { User } from "../api/auth/types";
import { isApiError } from "../api/types";

type AuthContextValue = {
    user: User | null;
    loading: boolean;
    setUser: (user: User | null) => void;
    logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    // On mount try to restore the session via the access-token cookie
    useEffect(() => {
        async function restoreSession() {
            try {
                const res = await getMe();
                if (!isApiError(res)) {
                    setUser(res.data);
                    
                    return;
                }
                // message.error("The session has expired. Please login again");
            } catch (err) {
                console.error("something went wrong");
            } finally {
                setLoading(false);
            }
        }

        restoreSession();
    }, []);

    function logout() {
        apiLogout();
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ user, loading, setUser, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

/*
 * Hook to consume the auth context.
 * Must be used inside AuthProvider.
 */
export function useAuth() {
    const ctx = useContext(AuthContext);

    if (!ctx) throw new Error("useAuth must be used inside AuthProvider");

    return ctx;
}

export default AuthProvider;
