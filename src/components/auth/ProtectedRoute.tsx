import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

/*
 * Renders the child routes only when a user is authenticated.
 * Otherwise redirects to the portfolio home.
 */
function ProtectedRoute() {
    const { user, loading } = useAuth();

    // Wait for the session restore before making a redirect decision
    if (loading) {
        return (
            <div className="flex items-center justify-center py-20 absolute inset-0 z-100000 bg-light-thirdary">
                <div className="h-10 w-10 animate-spin rounded-full border-5 border-highlight border-t-primary" />
            </div>
        );
    }

    if (!user) return <Navigate to="/portfolio" replace />;

    return <Outlet />;
}

export default ProtectedRoute;
