import { useCallback, useEffect, useRef, useState } from "react";
import { App } from "antd";

import { getSkills } from "../../api/skill";
import type {
    GetSkillsParams,
    Skill,
    UpdatedSkill,
} from "../../api/skill/types";
import { isApiError } from "../../api/types";
import SkillCard from "./SkillCard";
import { useSkillsContext } from "./SkillsContext";
import InlineError from "../util/InlineError";

function SkillItems() {
    const { message } = App.useApp();
    const {
        paginate,
        limit,
        isFeatured,
        loading,
        setLoading,
        categoryIds,
        searchTitle,
        sortDirection,
        refreshKey,
    } = useSkillsContext();
    const [skills, setSkills] = useState<Skill[]>([]);
    const [error, setError] = useState<string | null>(null);

    // Refs track the infinite scrolling state without causing extra renders
    const skillsRef = useRef<Skill[]>([]);
    const loadingRef = useRef(false);
    const pageRef = useRef(1);
    const totalCountRef = useRef<number | null>(null);
    const requestGenerationRef = useRef(0);
    const loadMoreRef = useRef<HTMLDivElement | null>(null);

    const loadSkills = useCallback(
        async function (pageToLoad: number, replace: boolean) {
            // Prevent duplicated requests while another request is running
            if (loadingRef.current) return;

            // Null totalCount means the first request did not finish yet, so more data may exist
            if (
                !replace &&
                totalCountRef.current !== null &&
                skillsRef.current.length >= totalCountRef.current
            ) {
                return;
            }

            loadingRef.current = true;
            setLoading(true);

            // The generation lets a newer filter request ignore stale responses
            const requestGeneration = requestGenerationRef.current;
            const params: GetSkillsParams = { limit, from: pageToLoad };

            // Send the featured filter only when featured skills are requested
            if (isFeatured) params.isFeatured = 1;

            if (searchTitle) params.title = searchTitle;

            // Active search, category, and sort filters are combined in every page request
            if (categoryIds.length > 0) params.categoryId = categoryIds;

            if (sortDirection) {
                params.sort = "title";
                params.dir = sortDirection;
            }

            try {
                const res = await getSkills(params);

                if (requestGeneration !== requestGenerationRef.current) return;

                if (isApiError(res)) {
                    console.error("Failed to fetch skills:", res);

                    const msg =
                        typeof res.message === "string"
                            ? res.message
                            : "Something went wrong";

                    setError(msg);
                    message.error(msg);
                } else {
                    setError(null);

                    // Filter changes replace the old list, while infinite scrolling appends to it
                    const nextSkills = replace
                        ? res.data
                        : [...skillsRef.current, ...res.data];

                    skillsRef.current = nextSkills;
                    setSkills(nextSkills);
                    totalCountRef.current = res.totalCount;

                    // Move to the next page only after the current page succeeds
                    pageRef.current = pageToLoad + 1;
                }
            } catch (error) {
                if (requestGeneration !== requestGenerationRef.current) return;

                console.error("Unexpected error while fetching skills:", error);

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
        [
            categoryIds,
            isFeatured,
            limit,
            message,
            searchTitle,
            setLoading,
            sortDirection,
        ],
    );

    function handleUpdateSkill(updatedSkill: UpdatedSkill) {
        let nextSkills: Skill[];

        // When isFeatured is passed and the user unfeatured the skill then remove it from here
        if (isFeatured && updatedSkill.isFeatured === false) {
            nextSkills = skillsRef.current.filter(
                (skill) => skill.id !== updatedSkill.id,
            );
        } else {
            // Merge the returned fields locally so updating does not reset pagination or filters
            nextSkills = skillsRef.current.map(function (skill) {
                if (skill.id !== updatedSkill.id) return skill;

                return { ...skill, ...updatedSkill };
            });
        }

        skillsRef.current = nextSkills;
        setSkills(nextSkills);
    }

    useEffect(
        function () {
            // Every filter or refresh-key change starts a new first-page request without hiding the current skills
            requestGenerationRef.current += 1;
            loadingRef.current = false;
            pageRef.current = 1;
            totalCountRef.current = null;
            setError(null);

            loadSkills(1, true);

            return function () {
                // Invalidate an unfinished request when the filters change or the component unmounts
                requestGenerationRef.current += 1;
                loadingRef.current = false;
            };
        },
        [loadSkills, refreshKey],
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
                    skillsRef.current.length >= totalCountRef.current
                ) {
                    return;
                }

                loadSkills(pageRef.current, false);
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
        [error, loadSkills, loading, paginate, skills.length],
    );

    return (
        <div className="relative pt-2 flex min-h-40 flex-col gap-4">
            {error ? <InlineError>{error}</InlineError> : null}
            {skills.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
                    {skills.map(function (skill) {
                        return (
                            <SkillCard
                                key={`skill-${skill.id}`}
                                skill={skill}
                                onUpdate={handleUpdateSkill}
                            />
                        );
                    })}
                </div>
            ) : null}
            {!loading && !error && skills.length === 0 ? (
                <div className="text-primary/70">No skills found.</div>
            ) : null}
            {paginate ? <div ref={loadMoreRef} className="h-1 w-full" /> : null}
            {loading ? (
                // Keep the loaded skills visible while the overlay blocks scrolling
                // and interaction
                <div className="absolute rounded-md animate-pulse-soft duration-150 inset-0 z-10 flex cursor-not-allowed touch-none items-center justify-center bg-light-secondary/80" />
            ) : null}
        </div>
    );
}

export default SkillItems;
