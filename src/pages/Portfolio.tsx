import { Suspense } from "react";
import { Outlet } from "react-router-dom";

import Header from "../components/portfolio/Header";
import FullPageLoading from "../components/util/FullPageLoading";
import Sidebar from "../components/portfolio/Sidebar";
import PrivateNavBar from "../components/portfolio/PrivateNavBar";
import Authenticated from "../components/auth/Authenticated";
import { Grid } from "antd";

function Portfolio() {
    const screen = Grid.useBreakpoint();

    // const colors = [
    //     "--color-ice-cyan",
    //     "--color-sky-blue",
    //     "--color-periwinkle",
    //     "--color-soft-violet",
    //     "--color-lavender-pink",
    //     "--color-muted-teal",
    // ].map((variable) =>
    //     getComputedStyle(document.documentElement)
    //         .getPropertyValue(variable)
    //         .trim(),
    // );

    return (
        <div className="min-h-full">
            <Header />

            {/* the strange width is the width - width of the sidebar - 2 of the width of the gap. When change those two make sure to change this one too */}
            <Authenticated>
                <div
                    className={`flex p-6 gap-2 w-full mt-0 ${screen.md ? "ms-auto w-[calc(100%-var(--spacing)*40-var(--spacing)*12)]!" : "flex-1"}`}
                >
                    <PrivateNavBar />
                </div>
            </Authenticated>

            <div className="flex gap-6 px-6 py-6">
                <Sidebar />

                {/* Width is full minus the sidebar width */}
                <div
                    className={`relative flex flex-col has-[.should-overflow-parent]:overflow-x-auto gap-6 ${screen.md ? "basis-[calc(100%-var(--spacing)*40)]" : "basis-full"}`}
                >
                    <Suspense fallback={<FullPageLoading />}>
                        <Outlet />
                    </Suspense>
                </div>
                
            </div>

            {/* <ThemeToggle /> */}
        </div>
    );
}

export default Portfolio;
