import { useEffect, useState } from "react";
import { FloatButton } from "antd";
import { LuMoon, LuSun } from "react-icons/lu";

function ThemeToggle() {
    const [darkMode, setDarkMode] = useState(() => {
        return document.documentElement.classList.contains("dark");
    });

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add("dark");

            return;
        }

        document.documentElement.classList.remove("dark");
    }, [darkMode]);

    function toggleTheme() {
        setDarkMode((prev) => !prev);
    }

    return (
        <FloatButton
            type="primary"
            icon={darkMode ? <LuSun /> : <LuMoon />}
            tooltip={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            onClick={toggleTheme}
            className="bg-primary! border-primary! shadow-lg! hover:bg-primary-lighter! hover:border-primary-lighter!"
        />
    );
}

export default ThemeToggle;
