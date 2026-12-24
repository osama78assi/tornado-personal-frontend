import { useEffect } from "react";

import { useAuth } from "../context/AuthContext";
import { useTrucker } from "../context/TrackerContext";

type TrackVisitCallback = () => void;

export function useTrackPage(pageName: string, track: TrackVisitCallback) {
    const { user, loading } = useAuth();
    const { visitedPages, saveVisitedPage } = useTrucker();

    useEffect(() => {
        function trackVisit() {
            if (loading || user) return;

            if (visitedPages[pageName]) return;

            // Save before the fire-and-forget request so remounting cannot track the same page twice
            saveVisitedPage(pageName);

            try {
                track();
            } catch (err) {
                console.error(`Unexpected error while tracking ${pageName} visit:`, err);
            }
        }

        trackVisit();
    }, [loading, pageName, saveVisitedPage, track, user, visitedPages]);
}
