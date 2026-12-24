import { LuCalendarDays, LuDatabase, LuSigma } from "react-icons/lu";

import SidebarNav, { type SidebarNavProps } from "./SidebarNav";
import { useState } from "react";
import useApp from "antd/es/app/useApp";
import { mirror } from "../../api/mirror";
import { isApiError } from "../../api/types";

function PrivateNavBar() {
    const [mirroring, setMirroring] = useState(false);
    const { message } = useApp();

    const navItems: SidebarNavProps[] = [
        {
            label: "Statistics by day",
            icon: <LuCalendarDays />,
            to: "/portfolio/tracker/by-day",
        },
        {
            label: "Total statistics",
            icon: <LuSigma />,
            to: "/portfolio/tracker/total",
        },
        {
            label: "Mirror data",
            icon: <LuDatabase />,
            to: "",
            isButton: true,
            onClick: async () => {
                setMirroring(true);
                const hide = message.loading(
                    "Mirroring application data...",
                    0,
                );

                try {
                    const res = await mirror();

                    if (isApiError(res)) {
                        message.error(
                            res.message
                                ? res.message
                                : "Failed to mirror application data",
                        );
                    }
                } catch (err) {
                    message.error("Failed to mirror application data");
                } finally {
                    hide();
                    message.success("Application data mirrored successfully");
                    setMirroring(false);
                }
            },
            disabled: mirroring,
        },
    ];

    return (
        <nav className="flex divide-x divide-highlight overflow-x-auto border border-highlight rounded-lg overflow-hidden shadow-xl w-fit">
            {navItems.map(function (navItem) {
                return (
                    <SidebarNav
                        key={`private-nav-${navItem.to}`}
                        label={navItem.label}
                        icon={navItem.icon}
                        to={navItem.to}
                        isButton={navItem.isButton}
                        onClick={navItem.onClick}
                        disabled={navItem.disabled}
                    />
                );
            })}
        </nav>
    );
}

export default PrivateNavBar;
