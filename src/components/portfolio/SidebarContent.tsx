import SidebarNav, { type SidebarNavProps } from "./SidebarNav";
import { useAuth } from "../../context/AuthContext";
import {
    LuBlocks,
    LuBriefcaseBusiness,
    LuFolderCode,
    LuHouse,
    LuLayoutGrid,
    LuLogOut,
    LuMail,
    LuTags,
    LuUserRound,
} from "react-icons/lu";
import { useState } from "react";
import { useTopViewport } from "../../hooks/useTopViewport";

type SidebarContentProps = {
    inDrawer?: boolean;
    onNavigate?: () => void;
};

function SidebarContent({ inDrawer = false, onNavigate }: SidebarContentProps) {
    const { logout } = useAuth();
    // To swtich the sidebar to fixed position. When the user reach the point
    const [sidebarFixed, setSibebarFixed] = useState(false);
    const scrolleleref = useTopViewport({
        onVisible: () => {
            setSibebarFixed(false);
        },
        onNotVisible: () => {
            setSibebarFixed(true);
        },
    });

    const navItems: SidebarNavProps[] = [
        { label: "Home", icon: <LuHouse />, to: "/portfolio" },
        {
            label: "Experience",
            icon: <LuBriefcaseBusiness />,
            to: "/portfolio/experience",
        },
        {
            label: "Projects",
            icon: <LuFolderCode />,
            to: "/portfolio/projects",
        },
        { label: "Skills", icon: <LuBlocks />, to: "/portfolio/skills" },
        {
            label: "Skill Categories",
            icon: <LuLayoutGrid />,
            to: "/portfolio/skill-categories",
            isProtected: true,
        },
        {
            label: "Project Categories",
            icon: <LuTags />,
            to: "/portfolio/project-categories",
            isProtected: true,
        },
        { label: "About me", icon: <LuUserRound />, to: "/portfolio/about" },
        { label: "Contact", icon: <LuMail />, to: "/portfolio/contact" },
        {
            label: "Logout",
            icon: <LuLogOut />,
            isProtected: true,
            isButton: true,
            onClick: () => {
                logout();
                onNavigate?.();
            },
            to: "",
            className: [
                "w-full!",
                "flex! justify-start! items-start! gap-3! px-5! py-4! text-primary! rounded-none! shadow-[none]! border-b border-b-highlight! font-medium transition-colors hover:bg-light-highlight! cursor-pointer duration-300 bg-light-secondary!",
            ].join(" "),
        },
    ];

    return (
        <>
            <div ref={scrolleleref} className="h-px mb-4" />
            <div
                className={
                    inDrawer
                        ? "h-full flex flex-col justify-between"
                        : [
                              "flex flex-col gap-4",
                              sidebarFixed ? "fixed w-40 top-2 h-[calc(100dvh-var(--spacing)*4)]!" : "",
                          ].join(" ")
                }
            >
                <nav
                    className={[
                        "flex flex-col divide-y divide-highlight overflow-auto w-",
                        inDrawer
                            ? ""
                            : "border border-highlight rounded-lg shadow-xl",
                    ].join(" ")}
                >
                    {navItems.map((item) => (
                        <SidebarNav
                            key={`navigate-${item.to}`}
                            label={item.label}
                            icon={item.icon}
                            to={item.to}
                            isProtected={item.isProtected}
                            inDrawer={inDrawer}
                            onNavigate={onNavigate}
                            isButton={item.isButton}
                            onClick={item.onClick}
                            className={item.className}
                        />
                    ))}
                </nav>
            </div>
        </>
    );
}

export default SidebarContent;
