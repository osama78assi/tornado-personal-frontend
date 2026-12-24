import { useEffect, useRef, useState, type ReactNode } from "react";

type TitleSwitchType = {
    content: string[];
    pauseOnComplete?: number | 500;
    typingSpeed?: number | 100;
    render?: (prefix: string, originalLength: number) => ReactNode;
    className?: string;

    // In case you want to add the prefix
    // The prefix will be written only once
    // It will be passed to the render callback function so you can customize the render
    prefix?: string;

    // Whether to start writing when the element is visible on the screen
    typeOnVisible?: boolean | true;

    // Dely before writing when the element is visible on the screen
    delyBeforeVisibleMs?: number | 100;
};

type Config = {
    // Which designation we are targeting
    currentContentEle: number;

    // Which char we will add
    contentCurrentChar: number;

    // Which mode we are in "adding or removing"
    mode: "adding" | "removing";

    // The actual content
    content: string;

    // Whether it is paused after the word completed
    isPausedAfterComplete: boolean;

    // The index of the prefix char to write
    prefixCharAt: number;

    // To know if the prefix has finished writing
    // This will be true in case there is no prefix passed
    hasPrefixWritten: boolean;

    // To notify the typing effects when the element is visible on the screen
    isVisible: boolean;
};

// The content will have at least one item (100%)
// Be carefull that content and prefix must not change during runtime. The component won't respond to their changes
export default function TypingEffect({
    content: content,
    typingSpeed: typingPerMs = 1000,
    pauseOnComplete: pauseOnCompleteMs = 500,
    render,
    prefix,
    className,
    delyBeforeVisibleMs = 100,
    typeOnVisible = true,
}: TitleSwitchType) {
    // For intersection observer
    const observedRef = useRef<HTMLPreElement | null>(null);

    // to refresh the UI
    const [, setRefreshUi] = useState(true);

    const config = useRef<Config>({
        currentContentEle: 0,
        contentCurrentChar: 0,
        mode: "adding",
        content: "",
        isPausedAfterComplete: false,
        prefixCharAt: 0,
        hasPrefixWritten: prefix ? false : true,

        isVisible: !typeOnVisible,
    });

    // The main useEffect to handle the content
    useEffect(() => {
        // When the use want to start typing when the element is visible
        // AND it's not visible yet. skip
        if (typeOnVisible && !config.current.isVisible) {
            return;
        }

        if (!config.current.hasPrefixWritten) {
            return;
        }

        const animetor = setInterval(() => {
            const currentContentEle = config.current.currentContentEle;
            const contentCurrentChar = config.current.contentCurrentChar;
            const mode = config.current.mode;

            if (config.current.isPausedAfterComplete) {
                return;
            }

            // 1. Check the mode. In case it's adding. then add
            if (mode === "adding") {
                // 1.2. Increase the counter to get the next char in case there is more
                if (contentCurrentChar < content[currentContentEle].length) {
                    config.current.content +=
                        content[currentContentEle][contentCurrentChar];

                    // Only increament if you can
                    if (
                        contentCurrentChar <=
                        content[currentContentEle].length - 1
                    ) {
                        config.current.contentCurrentChar++;
                    }
                } else if (contentCurrentChar < 0) {
                    // 1.3. When it's coming back from removing mode the char will be negative
                    config.current.contentCurrentChar = 0;
                } else {
                    // 1.4. Otherwise then flip the mode to be removing
                    config.current.mode = "removing";

                    // Pause the animation for a moment
                    config.current.isPausedAfterComplete = true;
                }
            }

            // 2. In case the mode is removing then remove
            if (mode === "removing") {
                // 2.1. When there is still characters. remove.
                // In case the current character was not the same as the length of the element
                if (
                    config.current.content.length > 0 &&
                    contentCurrentChar !== content[currentContentEle].length
                ) {
                    config.current.content = config.current.content.slice(
                        0,
                        contentCurrentChar,
                    );
                    // Decrease. Btw the first time this code won't remove a thing.
                    // as the current char will be equal to the length of the chosen element
                    if (config.current.contentCurrentChar !== 0)
                        config.current.contentCurrentChar--;
                } else if (
                    contentCurrentChar === content[currentContentEle].length
                ) {
                    // 2.2. Just decrease

                    config.current.contentCurrentChar--;
                } else {
                    // 2.3. Switch the mode when there is no more characters.
                    config.current.mode = "adding";

                    // Set the element is next one (cyclic so last element go to first one)
                    config.current.currentContentEle =
                        (currentContentEle + 1) % content.length;
                }
            }

            // 3. Refresh the Ui
            setRefreshUi((s) => !s);
        }, typingPerMs);

        return () => {
            if (animetor) clearInterval(animetor);
        };
    }, [
        config.current.isPausedAfterComplete,
        config.current.hasPrefixWritten,
        config.current.isVisible,
    ]);

    // To pause the animation when the word get completed
    // this is for content
    useEffect(() => {
        if (config.current.isPausedAfterComplete) {
            setTimeout(() => {
                config.current.isPausedAfterComplete = false;
            }, pauseOnCompleteMs + typingPerMs);
        }
    }, [config.current.isPausedAfterComplete]);

    // Typing effect for the prefix, in case exists
    useEffect(() => {
        if (typeOnVisible && !config.current.isVisible) {
            return;
        }

        if (typeof prefix !== "string") {
            return;
        }

        const animate = setInterval(() => {
            // 1. Update the counter
            if (config.current.prefixCharAt < prefix.length) {
                config.current.prefixCharAt++;
            } else {
                // The prefix has been written to the screen
                config.current.hasPrefixWritten = true;

                // Clear the current interval
                clearInterval(animate);
            }

            // 3. Update the UI
            setRefreshUi((t) => !t);
        }, typingPerMs);

        return () => {
            clearInterval(animate);
        };
    }, [config.current.isVisible]); // You can't change the prefix during runtime

    // Listening to the intersection observer
    useEffect(() => {
        // When the use want to type directly. Just return
        if (!typeOnVisible) {
            return;
        }

        if (!observedRef.current) {
            return;
        }

        function callback(
            entries: IntersectionObserverEntry[],
            observer: IntersectionObserver,
        ) {
            const mainEntry = entries[0];

            // When intersecting. Set a timer to start typing
            if (mainEntry.isIntersecting) {
                const timer = setTimeout(() => {
                    config.current.isVisible = true;

                    setRefreshUi((r) => !r);

                    // Stop watching
                    observer.disconnect();

                    clearTimeout(timer);
                }, delyBeforeVisibleMs);
            }
        }

        const observer = new IntersectionObserver(callback, {
            root: null,
            threshold: 0.8,
        });

        observer.observe(observedRef.current);
    }, []);

    return (
        <pre ref={observedRef} className="text-wrap!">
            <span
                className={`terminal-font text-primary mb-3 pr-8 ${className ?? className}`}
            >
                {/* When render is passed, pass the content to it */}
                {typeof prefix === "string" && render
                    ? render(
                          prefix.slice(0, config.current.prefixCharAt),
                          prefix.length,
                      )
                    : null}

                {/* When the render isn't passed. Write it directly */}
                {typeof prefix === "string" && !render
                    ? prefix.slice(0, config.current.prefixCharAt)
                    : null}

                <span className="relative terminal-font">
                    {config.current.content}
                    <span className="cursor-animation text-center duration-1 relative inline-block h-6 translate-y-1 w-3 bg-primary" />
                </span>
            </span>
        </pre>
    );
}
