import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";

import { useSearchParams } from "react-router-dom";

type Session = {
    session: string;
    createdAt: Date;
};

type History = {
    session: string;
    visitedPages: {
        [key: string]: string;
    };
};

export type Source = {
    source: string;
    session: string;
};

type TrackerContext = {
    source: string;
    saveVisitedPage: (page: string) => void;
} & Session &
    History &
    Source;

// Session lifetime is considered as one hour. in case the user entered in one hour window again then
// The session is valid
const SESSION_DURATION = 3600;

const TrackerContext = createContext<TrackerContext | null>(null);

function TrackerProvider({ children }: { children: React.ReactNode }) {
    const [params] = useSearchParams();
    const sessionRef = useRef<Session | null>(null);
    const historyRef = useRef<History | null>(null);
    const sourceRef = useRef<Source | null>(null);

    // Don't render the children till we retrieve the entire state
    const [render, setRender] = useState(false);

    // Check the local storage in case there was a session id then use it if it's valid for one hour
    // In case there is no one then create and return
    function getSession(): Session {
        // Get the local storage
        const session = localStorage.getItem("session");
        if (typeof session === "string") {
            const sessionData: Session = JSON.parse(session);

            sessionData.createdAt = new Date(sessionData.createdAt);

            if (
                (new Date().getTime() - sessionData.createdAt.getTime()) /
                    1000 >
                SESSION_DURATION
            ) {
                return createSessionObject();
            }

            return sessionData;
        }

        return createSessionObject();
    }

    // Create the object in case not exists and returns it
    function createSessionObject(): Session {
        const session = crypto.randomUUID();
        const createdAt = new Date();

        return { session, createdAt };
    }

    // Init the session in the ref. And in the local storage
    // Fallback plan. create new session
    function initiateSession() {
        let session: Session | null = null;
        try {
            session = getSession();
        } catch (err) {
            session = {
                session: crypto.randomUUID(),
                createdAt: new Date(),
            };
        }

        sessionRef.current = session;

        const date = session.createdAt;
        date.setMilliseconds(0);
        date.setSeconds(0);
        date.setMinutes(0);
        date.setHours(0);

        // Save it in the local storage
        localStorage.setItem(
            "session",
            JSON.stringify({
                session: session.session,
                createdAt: date.toISOString(),
            }),
        );
    }

    // Same with history. But the history will be considered as stale if the session is different
    // This function should be called directly after initiating the session
    function getHistory(): History {
        const history = localStorage.getItem("history");
        const sessionId = (sessionRef.current as Session).session;

        if (typeof history === "string") {
            const oldHistory: History = JSON.parse(history);
            if (oldHistory.session === sessionId) {
                return oldHistory;
            }

            return {
                session: sessionId,
                visitedPages: {},
            };
        }

        return {
            session: sessionId,
            visitedPages: {},
        };
    }

    // Remember to initiate the history after you initiate the session
    function initiateHistory() {
        let history: History | null = null;
        try {
            history = getHistory();
        } catch (err) {
            history = {
                session: (sessionRef.current as Session).session,
                visitedPages: {},
            };
        }

        historyRef.current = history;

        localStorage.setItem(
            "history",
            JSON.stringify({
                session: history.session,
                visitedPages: history.visitedPages,
            }),
        );
    }

    // The source of the truth of the 'source' is coming from the URL search params
    // But that could be lost after first direction, for that it get saved in the local storage
    function getSource() {
        const source = localStorage.getItem("source");
        const sessionId = (sessionRef.current as Session).session;

        if (typeof source === "string") {
            const sourceData: Source = JSON.parse(source);

            if (sessionId !== sourceData.session) {
                return createSource();
            }

            return sourceData;
        }

        return createSource();
    }

    // The source could be created from the URL search params or it's unknown
    function createSource(): Source {
        const source = params.get("vf") ?? "unknown";

        return {
            session: (sessionRef.current as Session).session,
            source,
        };
    }

    // This step should be called after initiating the session too
    function initiateSource() {
        let source: Source | null = null;
        try {
            source = getSource();
        } catch (err) {
            source = {
                session: (sessionRef.current as Session).session,
                source: params.get("vf") ?? "unknown",
            };
        }

        sourceRef.current = source;

        // Save it in the local storage
        localStorage.setItem(
            "source",
            JSON.stringify({
                session: source.session,
                source: source.source,
            }),
        );
    }

    const saveVisitedPage = useCallback(function (page: string) {
        const history = historyRef.current;

        if (!history) return;

        const date = new Date();
        date.setMilliseconds(0);
        date.setSeconds(0);
        date.setMinutes(0);
        date.setHours(0);

        history.visitedPages[page] = date.toISOString();

        localStorage.setItem(
            "history",
            JSON.stringify({
                session: history.session,
                visitedPages: history.visitedPages,
            }),
        );
    }, []);

    useEffect(() => {
        // Update the session
        // In case any of the session initializing then reset all
        try {
            initiateSession();
        } catch (err) {}
        initiateHistory();
        initiateSource();

        // Redner
        setRender(true);
    }, []);

    return (
        <TrackerContext.Provider
            value={{
                ...(sessionRef.current as Session),
                ...(historyRef.current as History),
                source: params.get("vf") ?? "unknown",
                saveVisitedPage,
            }}
        >
            {render ? children : null}
        </TrackerContext.Provider>
    );
}

/*
 * Hook to consume the tracker context.
 * Must be used inside TrackerProvider.
 */
export function useTrucker() {
    const ctx = useContext(TrackerContext);

    if (!ctx) throw new Error("useTrucker must be used inside TrackerProvider");

    return ctx;
}

export default TrackerProvider;
