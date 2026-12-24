import { useCallback, useEffect, useRef, useState } from "react";
import { App } from "antd";

import { getEducations } from "../../../api/education";
import type {
    Education,
    GetEducationsParams,
    UpdatedEducation,
} from "../../../api/education/types";
import { isApiError } from "../../../api/types";
import InlineError from "../../util/InlineError";
import EducationCard from "./EducationCard";

type EducationItemsProps = {
    refreshKey?: number;
};

function EducationItems({ refreshKey = 0 }: EducationItemsProps) {
    const { message } = App.useApp();
    const [educations, setEducations] = useState<Education[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [localRefreshKey, setLocalRefreshKey] = useState(0);

    // Refs track the infinite scrolling state without causing extra renders
    const educationsRef = useRef<Education[]>([]);
    const loadingRef = useRef(false);
    const pageRef = useRef(1);
    const totalCountRef = useRef<number | null>(null);
    const requestGenerationRef = useRef(0);
    const loadMoreRef = useRef<HTMLDivElement | null>(null);

    function refreshEducations() {
        setLocalRefreshKey((currentKey) => currentKey + 1);
    }

    const loadEducations = useCallback(
        async (pageToLoad: number, replace: boolean) => {
            // Prevent duplicated requests while another request is running
            if (loadingRef.current) return;

            // Null totalCount means the first request did not finish yet, so more data may exist
            if (
                !replace &&
                totalCountRef.current !== null &&
                educationsRef.current.length >= totalCountRef.current
            ) {
                return;
            }

            loadingRef.current = true;
            setLoading(true);
            setError(null);

            // The generation lets a newer request ignore stale responses
            const requestGeneration = requestGenerationRef.current;
            const params: GetEducationsParams = { limit: 10, from: pageToLoad };

            try {
                const res = await getEducations(params);

                if (requestGeneration !== requestGenerationRef.current) return;

                if (isApiError(res)) {
                    console.error("Failed to fetch educations:", res);

                    setError(res.message || "Something went wrong");
                    message.error(
                        typeof res.message === "string"
                            ? res.message
                            : "Something went wrong",
                    );
                } else {
                    setError(null);

                    // Refreshing replaces the old list, while infinite scrolling appends to it
                    const nextEducations = replace
                        ? res.data
                        : [...educationsRef.current, ...res.data];

                    educationsRef.current = nextEducations;
                    setEducations(nextEducations);
                    totalCountRef.current = res.totalCount;

                    // Move to the next page only after the current page succeeds
                    pageRef.current = pageToLoad + 1;
                }
            } catch (error) {
                if (requestGeneration !== requestGenerationRef.current) return;

                console.error(
                    "Unexpected error while fetching educations:",
                    error,
                );

                const errorMessage = "Something went wrong. Please try again.";

                setError(errorMessage);
                message.error(errorMessage);
            } finally {
                if (requestGeneration === requestGenerationRef.current) {
                    loadingRef.current = false;
                    setLoading(false);
                }
            }
        },
        [message],
    );

    function handleUpdateEducation(updatedEducation: UpdatedEducation) {
        // Merge the returned fields locally so updating does not reset pagination
        const nextEducations = educationsRef.current.map((education) => {
            if (education.id !== updatedEducation.id) return education;

            return { ...education, ...updatedEducation };
        });

        educationsRef.current = nextEducations;
        setEducations(nextEducations);
    }

    const combinedRefreshKey = refreshKey + localRefreshKey;

    useEffect(() => {
        // Every refresh-key change starts a new first-page request without hiding the current educations
        requestGenerationRef.current += 1;
        loadingRef.current = false;
        pageRef.current = 1;
        totalCountRef.current = null;

        const timeoutId = window.setTimeout(() => {
            loadEducations(1, true);
        }, 0);

        return () => {
            // Invalidate an unfinished request when the component refreshes or unmounts
            window.clearTimeout(timeoutId);
            requestGenerationRef.current += 1;
            loadingRef.current = false;
        };
    }, [combinedRefreshKey, loadEducations]);

    // The observer is recreated after loading because a small limit can leave the sentinel visible
    useEffect(() => {
        if (error) return;

        const target = loadMoreRef.current;

        if (!target) return;

        function handleIntersection(entries: IntersectionObserverEntry[]) {
            // Fetch the next page when the bottom element enters the viewport
            if (!entries[0].isIntersecting) return;

            if (
                totalCountRef.current !== null &&
                educationsRef.current.length >= totalCountRef.current
            ) {
                return;
            }

            loadEducations(pageRef.current, false);
        }

        const observer = new IntersectionObserver(handleIntersection, {
            // Start loading a little before the user reaches the bottom
            rootMargin: "100px",
        });

        observer.observe(target);

        return () => {
            // Remove the old observer before loading state or rendered items change it again
            observer.disconnect();
        };
    }, [error, loadEducations, loading, educations.length]);

    return (
        <div className="relative pt-2 flex min-h-40 flex-col gap-4">
            {error ? <InlineError>{error}</InlineError> : null}

            {educations.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    {educations.map((education) => {
                        return (
                            <EducationCard
                                key={`education-${education.id}`}
                                education={education}
                                loading={loading}
                                onUpdate={handleUpdateEducation}
                                refreshEducations={refreshEducations}
                            />
                        );
                    })}
                </div>
            ) : null}

            {!loading && !error && educations.length === 0 ? (
                <div className="text-primary/70">No education found.</div>
            ) : null}

            <div ref={loadMoreRef} className="h-1 w-full" />

            {loading ? (
                // Keep the loaded educations visible while the overlay blocks scrolling and interaction
                <div className="absolute rounded-md animate-pulse-soft duration-150 inset-0 z-10 flex cursor-not-allowed touch-none items-center justify-center bg-light-secondary/80" />
            ) : null}
        </div>
    );
}

export default EducationItems;
