import { useState } from "react";
import { Button, Drawer, Grid } from "antd";
import { FaBars, FaTimes } from "react-icons/fa";

import SidebarContent from "./SidebarContent";

function Sidebar() {
    const screens = Grid.useBreakpoint();
    const [open, setOpen] = useState(false);

    function close() {
        setOpen(false);
    }

    // antd's `md` breakpoint is 768px — below that we treat it as phone view
    if (screens.md) {
        return (
            <aside className="basis-40 shrink-0">
                <SidebarContent />
            </aside>
        );
    }

    return (
        <>
            <Button
                type="primary"
                size="large"
                icon={open ? <FaTimes /> : <FaBars />}
                onClick={() => setOpen(!open)}
                className={[
                    "fixed! bottom-[30%] z-1001 rounded-l-none! rounded-r-lg! ",
                    "bg-primary! border-primary! transition-[left]! duration-300!",
                    open ? "left-72" : "left-0",
                ].join(" ")}
            />

            <Drawer
                placement="left"
                open={open}
                onClose={close}
                className="w-72! shadow-none!"
                closable={false}
                classNames={{ body: "p-4! px-0! bg-light-secondary!", wrapper: "shadow-[none]!" }}
            >
                <SidebarContent inDrawer onNavigate={close} />
            </Drawer>
        </>
    );
}

export default Sidebar;
