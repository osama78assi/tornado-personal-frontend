import { lazy } from "react";
import { RouterProvider, Navigate, createBrowserRouter } from "react-router-dom";
import { App as AntApp } from "antd";

import AuthProvider from "./context/AuthContext";
import AppLayout from "./AppLayout";
import ProtectedRoute from "./components/auth/ProtectedRoute";

const Portfolio = lazy(function () {
    return import("./pages/Portfolio");
});

const Home = lazy(function () {
    return import("./pages/Home");
});

const Experiences = lazy(function () {
    return import("./pages/Experiences");
});

const Projects = lazy(function () {
    return import("./pages/Projects");
});

const ProjectView = lazy(function () {
    return import("./pages/ProjectView");
});

const ProjectCreation = lazy(function () {
    return import("./pages/ProjectCreation");
});

const About = lazy(function () {
    return import("./pages/About");
});

const SkillsMainSection = lazy(function () {
    return import("./pages/Skills");
});

const Contact = lazy(function () {
    return import("./pages/Contact");
});

const LoginPage = lazy(function () {
    return import("./pages/Login");
});

const NotFound = lazy(function () {
    return import("./pages/NotFound");
});

const ExperienceView = lazy(function () {
    return import("./pages/ExperienceView");
});

const ExperienceCreation = lazy(function () {
    return import("./pages/ExperienceCreation");
});

const SkillCategoryPage = lazy(function () {
    return import("./pages/SkillCategory");
});

const ProjectCategoryPage = lazy(function () {
    return import("./pages/ProjectCategory");
});

const TrackerByDay = lazy(function () {
    return import("./pages/TrackerByDay");
});

const TrackerTotal = lazy(function () {
    return import("./pages/TrackerTotal");
});

const router = createBrowserRouter([
    {
        path: "/",
        element: <AppLayout />,
        children: [
            { index: true, element: <Navigate to="/portfolio" replace /> },
            { path: "login", element: <LoginPage /> },
            {
                path: "portfolio",
                element: <Portfolio />,
                children: [
                    { index: true, element: <Home /> },
                    {
                        path: "experience",
                        children: [
                            { index: true, element: <Experiences /> },
                            { path: ":id", element: <ExperienceView /> },
                            {
                                element: <ProtectedRoute />,
                                children: [
                                    {
                                        path: "create",
                                        element: <ExperienceCreation />,
                                    },
                                ],
                            },
                        ],
                    },
                    {
                        path: "projects",
                        children: [
                            { index: true, element: <Projects /> },
                            { path: ":id", element: <ProjectView /> },
                            {
                                element: <ProtectedRoute />,
                                children: [
                                    {
                                        path: "create",
                                        element: <ProjectCreation />,
                                    },
                                ],
                            },
                        ],
                    },
                    { path: "about", element: <About /> },
                    { path: "skills", element: <SkillsMainSection /> },
                    {
                        element: <ProtectedRoute />,
                        children: [
                            {
                                path: "skill-categories",
                                element: <SkillCategoryPage />,
                            },
                            {
                                path: "project-categories",
                                element: <ProjectCategoryPage />,
                            },
                            {
                                path: "tracker/by-day",
                                element: <TrackerByDay />,
                            },
                            {
                                path: "tracker/total",
                                element: <TrackerTotal />,
                            },
                        ],
                    },
                    { path: "contact", element: <Contact /> },
                ],
            },
            { path: "*", element: <NotFound /> },
        ],
    },
]);

function App() {
    return (
        <AntApp>
            <AuthProvider>
                <RouterProvider router={router} useTransitions={false} />
            </AuthProvider>
        </AntApp>
    );
}

export default App;
