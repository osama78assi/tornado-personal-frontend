import { useEffect, useState } from "react";
import { App } from "antd";
import Markdown from "react-markdown";

import { getAboutMe } from "../../api/aboutMe";
import type { AboutMe } from "../../api/aboutMe/types";
import { isApiError } from "../../api/types";
import markdownComponents from "../../util/markdownComponents";
import Authenticated from "../auth/Authenticated";
import InlineError from "../util/InlineError";
import SummaryActions from "./SummaryActions";
import TypingEffect from "./TypingEffect";

function Summary() {
    const { message } = App.useApp();
    const [aboutMe, setAboutMe] = useState<AboutMe | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let ignore = false;

        async function fetchAboutMe() {
            try {
                const res = await getAboutMe();

                if (ignore) return;

                if (isApiError(res)) {
                    if (res.code === "NOT_FOUND") {
                        setAboutMe(null);
                        setError(null);

                        return;
                    }

                    console.error("Failed to fetch about me:", res);

                    const errorMessage =
                        typeof res.message === "string"
                            ? res.message
                            : "Something went wrong";

                    setError(errorMessage);
                    message.error(errorMessage);

                    return;
                }

                setAboutMe(res.data);
                setError(null);
            } catch (error) {
                if (ignore) return;

                console.error(
                    "Unexpected error while fetching about me:",
                    error,
                );

                const errorMessage = "Something went wrong. Please try again.";

                setError(errorMessage);
                message.error(errorMessage);
            } finally {
                if (!ignore) setLoading(false);
            }
        }

        fetchAboutMe();

        return () => {
            ignore = true;
        };
    }, [message]);

    function handleCreate(createdAboutMe: AboutMe) {
        setAboutMe(createdAboutMe);
        setError(null);
    }

    function handleUpdate(updatedAboutMe: AboutMe) {
        setAboutMe(updatedAboutMe);
        setError(null);
    }

    return (
        <div className="relative min-h-40 overflow-y-auto rounded-lg p-6 border border-highlight shadow-lg bg-light-secondary w-full wrap-anywhere">
            {!loading && !error ? (
                <Authenticated>
                    <SummaryActions
                        aboutMe={aboutMe}
                        onCreate={handleCreate}
                        onUpdate={handleUpdate}
                    />
                </Authenticated>
            ) : null}

            {error ? <InlineError>{error}</InlineError> : null}

            {aboutMe ? (
                <div>
                    <div className="h-28 sm:h-16 md:h-14">
                        <TypingEffect
                            content={aboutMe.designations}
                            render={(prefix) => {
                                return (
                                    <span className="terminal-font">
                                        <span className="terminal-font font-bold! tracking-tight">
                                            osama@dev
                                            <span className="ms-[0.4rem] terminal-font">
                                                #
                                            </span>
                                        </span>{" "}
                                        {prefix}
                                    </span>
                                );
                            }}
                            // typeOnVisible={false}
                            prefix="I'm Osama Assi, "
                            className="text-xl!"
                            typingSpeed={100}
                        />
                    </div>

                    <div className="text-primary/80 leading-relaxed mt-4">
                        <Markdown components={markdownComponents}>
                            {aboutMe.summary}
                        </Markdown>
                    </div>
                </div>
            ) : null}

            {!loading && !error && !aboutMe ? (
                <p className="text-primary/70 font-medium">NO SUMMARY</p>
            ) : null}

            {loading ? (
                // Keep the summary covered while the first request is running
                <div className="absolute rounded-lg animate-pulse-soft duration-150 inset-0 z-10 flex cursor-not-allowed touch-none items-center justify-center bg-light-secondary/80" />
            ) : null}
        </div>
    );
}

export default Summary;
