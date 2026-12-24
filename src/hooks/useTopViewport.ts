import { useEffect, useRef } from "react";

// In case you want to do an action when the top of the element
// Overlap with the top of the viewport. It can be used in order to make
// an element sticky using fixed position, because sticky can hurt performance
// and sometimes it has strict coniditions like any ancestor must have overflow: visible

type Config = {
    hasBeenCalled: boolean;
};

export function useTopViewport({
     onVisible,
     onNotVisible,
}: {
    onVisible: () => void;
    onNotVisible: () => void;
}) {
    const eleRef = useRef<HTMLDivElement | null>(null);
    const config = useRef<Config>({
        hasBeenCalled: false,
    });

    function handleIntersection(entries: IntersectionObserverEntry[]) {
        const mainEntry = entries[0];

        
        if (!eleRef.current) return;

        // When there is no intersection
        // and top is greater or equal to zero meaning the intersction happened from the top page
        // The scroll direction is from up
        if (!mainEntry.isIntersecting && mainEntry.boundingClientRect.top <= 0) {
            onNotVisible();
            config.current.hasBeenCalled = true;
            return;
        }

        // When it has been called
        // And intersecting
        // Then toggle
        // The top is minus, the scroll is coming from down
        if (
            mainEntry.boundingClientRect.top >= 0 &&
            config.current.hasBeenCalled
        ) {
            onVisible();
            config.current.hasBeenCalled = false;
        }
    }

    useEffect(() => {
        const target = eleRef.current;

        if (!target) return;

        const observer = new IntersectionObserver(handleIntersection, {
            root: null,
            threshold: [1], // The element is fully visible on the screen
        });

        observer.observe(target);

        return () => {
            observer.disconnect();
        };
    }, []);

    return eleRef;
}
