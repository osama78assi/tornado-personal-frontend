import { NavLink } from "react-router-dom";

import Authenticated from "../auth/Authenticated";
import { Button } from "antd";

export type SidebarNavProps = {
    label: string;
    icon: React.ReactNode;
    to: string;
    isButton?: boolean;
    isProtected?: boolean;
    inDrawer?: boolean;
    disabled?: boolean;
    onNavigate?: () => void;
    onClick?: () => void;
    className?: string;
};

function SidebarNav({
    label,
    icon,
    to,
    onClick,
    isButton = false,
    isProtected = false,
    inDrawer = false,
    disabled = false,
    onNavigate,
    className = "",
}: SidebarNavProps) {
    const link = (
        <NavLink
            to={to}
            end={to === "/portfolio"}
            onClick={onNavigate}
            className={({ isActive }) =>
                [
                    "flex items-center gap-2 px-5 py-4 text-primary! hover:text-primary-lighteset! font-medium transition-colors! duration-300",
                    inDrawer || isActive ? "" : "bg-light-secondary!",
                    isActive
                        ? "bg-light-highlight!"
                        : "hover:bg-light-highlight!",
                    className ? className : "",
                ].join(" ")
            }
        >
            <span className="text-lg">{icon}</span>
            {label}
        </NavLink>
    );

    const button = (
        <Button
            type="primary"
            className={[
                "flex items-center gap-2 px-5 py-4 h-full! text-primary! hover:text-primary-lighteset! hover:bg-light-highlight! font-medium transition-colors! duration-300",
                inDrawer ? "" : "bg-light-secondary!",
                className ? className : "",
            ].join(" ")}
            disabled={disabled}
            onClick={onClick}
        >
            <span className="text-lg">{icon}</span>
            {label}
        </Button>
    );

    if (isProtected) {
        return <Authenticated>{isButton ? button : link}</Authenticated>;
    }

    return isButton ? button : link;
}

export default SidebarNav;
