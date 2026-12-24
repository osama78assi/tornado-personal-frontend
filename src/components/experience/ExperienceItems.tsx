import { useCallback, useEffect, useRef, useState } from "react";
import { App } from "antd";

import { getExperiences } from "../../api/experience";
import type {
    Experience,
    GetExperiencesParams,
} from "../../api/experience/types";
import { isApiError } from "../../api/types";
import InlineError from "../util/InlineError";
import ExperienceCard from "./ExperienceCard";
import { useExperiencesContext } from "./ExperiencesContext";

function ExperienceItems() {
    const { message } = App.useApp();
    const {
        paginate,
        limit,
        loading,
        setLoading,
        searchDesignation,
        sortDirection,
        refreshKey,
    } = useExperiencesContext();
    const [experiences, setExperiences] = useState<Experience[]>([]);
    const [error, setError] = useState<string | null>(null);

    // Refs track the infinite scrolling state without causing extra renders
    const experiencesRef = useRef<Experience[]>([]);
    // Ref mirrors the loading state so callbacks read the current value without stale closures
    const loadingRef = useRef(false);
    // Tracks the next page number to request when the sentinel becomes visible
    const pageRef = useRef(1);
    // Null until the first response arrives; used to know when all pages are loaded
    const totalCountRef = useRef<number | null>(null);
    // Incremented on every new request cycle so stale responses from old cycles are ignored
    // When there was a loading and the component forced to re-render, a race condition is possible
    // This prevents the race condition from happening
    const requestGenerationRef = useRef(0);
    // Attached to the sentinel element that triggers the next page via IntersectionObserver
    const loadMoreRef = useRef<HTMLDivElement | null>(null);

    const loadExperiences = useCallback(
        async function (pageToLoad: number, replace: boolean) {
            // Prevent duplicated requests while another request is running
            if (loadingRef.current) return;

            // Null totalCount means the first request did not finish yet, so more data may exist
            if (
                !replace &&
                totalCountRef.current !== null &&
                experiencesRef.current.length >= totalCountRef.current
            ) {
                return;
            }

            loadingRef.current = true;
            setLoading(true);

            // The generation lets a newer filter request ignore stale responses
            const requestGeneration = requestGenerationRef.current;
            const params: GetExperiencesParams = { limit, from: pageToLoad };

            if (searchDesignation) params.designation = searchDesignation;

            // Active sort filter is applied when set
            if (sortDirection) {
                params.sort = "startDate";
                params.dir = sortDirection;
            }

            try {
                const res = await getExperiences(params);

                if (requestGeneration !== requestGenerationRef.current) return;

                if (isApiError(res)) {
                    console.error("Failed to fetch experiences:", res);

                    setError(
                        typeof res.message === "string"
                            ? res.message
                            : "Something went wrong",
                    );
                    message.error(res.message);
                } else {
                    setError(null);

                    // Filter changes replace the old list, while infinite scrolling appends to it
                    const nextExperiences = replace
                        ? res.data
                        : [...experiencesRef.current, ...res.data];

                    experiencesRef.current = nextExperiences;
                    setExperiences(nextExperiences);
                    totalCountRef.current = res.totalCount;

                    // Move to the next page only after the current page succeeds
                    pageRef.current = pageToLoad + 1;
                }
            } catch (error) {
                if (requestGeneration !== requestGenerationRef.current) return;

                console.error(
                    "Unexpected error while fetching experiences:",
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
        [limit, message, searchDesignation, setLoading, sortDirection],
    );

    function handleDelete(id: string) {
        const nextExperiences = experiencesRef.current.filter(
            (exp) => exp.id !== id,
        );

        experiencesRef.current = nextExperiences;
        setExperiences(nextExperiences);
    }

    function handleUpdate(updated: Experience) {
        const nextExperiences = experiencesRef.current.map(function (exp) {
            if (exp.id !== updated.id) return exp;

            return { ...exp, ...updated };
        });

        experiencesRef.current = nextExperiences;
        setExperiences(nextExperiences);
    }

    useEffect(
        function () {
            // Every filter or refresh-key change starts a new first-page request without hiding the current experiences
            requestGenerationRef.current += 1;
            loadingRef.current = false;
            pageRef.current = 1;
            totalCountRef.current = null;
            setError(null);

            loadExperiences(1, true);

            return function () {
                // Invalidate an unfinished request when the filters change or the component unmounts
                requestGenerationRef.current += 1;
                loadingRef.current = false;
            };
        },
        [loadExperiences, refreshKey],
    );

    // The observer is recreated after loading because a small limit can leave the sentinel visible
    useEffect(
        function () {
            // Pagination is disabled, so there is no need to observe anything
            if (!paginate || error) return;

            const target = loadMoreRef.current;

            if (!target) return;

            function handleIntersection(entries: IntersectionObserverEntry[]) {
                // Fetch the next page when the bottom element enters the viewport
                if (!entries[0].isIntersecting) return;

                if (
                    totalCountRef.current !== null &&
                    experiencesRef.current.length >= totalCountRef.current
                ) {
                    return;
                }

                loadExperiences(pageRef.current, false);
            }

            const observer = new IntersectionObserver(handleIntersection, {
                // Start loading a little before the user reaches the bottom
                rootMargin: "100px",
            });

            observer.observe(target);

            return function () {
                // Remove the old observer before loading state or rendered items change it again
                observer.disconnect();
            };
        },
        [error, loadExperiences, loading, paginate, experiences.length],
    );

    return (
        <div className="relative pt-2 flex min-h-40 flex-col gap-4">
            {error ? <InlineError>{error}</InlineError> : null}

            {experiences.length > 0 ? (
                <div className="flex flex-col gap-4">
                    {experiences.map(function (experience) {
                        return (
                            <ExperienceCard
                                key={`experience-${experience.id}`}
                                experience={experience}
                                onDelete={handleDelete}
                                onUpdate={handleUpdate}
                            />
                        );
                    })}
                </div>
            ) : null}

            {!loading && !error && experiences.length === 0 ? (
                <div className="text-primary/70">No experiences found.</div>
            ) : null}

            {paginate ? <div ref={loadMoreRef} className="h-1 w-full" /> : null}

            {loading ? (
                // Keep the loaded experiences visible while the overlay blocks scrolling and interaction
                <div className="absolute rounded-md animate-pulse-soft duration-150 inset-0 z-10 flex cursor-not-allowed touch-none items-center justify-center bg-light-secondary/80" />
            ) : null}
        </div>
    );
}

export default ExperienceItems;
