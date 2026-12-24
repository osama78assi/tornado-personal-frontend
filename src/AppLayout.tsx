import { Suspense } from "react";
import { Outlet } from "react-router-dom";

import TrackerProvider from "./context/TrackerContext";
import FullPageLoading from "./components/util/FullPageLoading";

function AppLayout() {
    return (
        <TrackerProvider>
            <Suspense fallback={<FullPageLoading full />}>
                <Outlet />
            </Suspense>
        </TrackerProvider>
    );
}

export default AppLayout;
