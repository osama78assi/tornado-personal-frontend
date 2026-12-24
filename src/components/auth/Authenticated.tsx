import { useAuth } from "../../context/AuthContext";

/*
 * Renders its children only when a user is authenticated.
 * Otherwise renders nothing.
 */
function Authenticated({ children }: { children: React.ReactNode }) {
    const { user } = useAuth();

    if (!user) return null;

    return <>{children}</>;
}

export default Authenticated;
