import LoginForm from "../components/auth/LoginForm";
import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";

function LoginPage() {
    const { user } = useAuth();

    if (user) {
        return <Navigate to={"/"} replace={true} />;
    }

    return <LoginForm />;
}

export default LoginPage;
