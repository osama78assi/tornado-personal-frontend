import { useCallback, useEffect, useRef, useState } from "react";
import { App } from "antd";

import { getSkillCategories } from "../../../api/skill";
import type {
    GetSkillCategoriesParams,
    SkillCategory,
    UpdatedSkillCategory,
} from "../../../api/skill/types";
import { isApiError } from "../../../api/types";
import InlineError from "../../util/InlineError";
import SkillCategoryCard from "./SkillCategoryCard";

type SkillCategoryItemsProps = {
    searchTitle: string;
    sortDirection: "asc" | "desc" | null;
    refreshKey: number;
    onLoading: (loading: boolean) => void;
};

function SkillCategoryItems({
    searchTitle,
    sortDirection,
    refreshKey,
    onLoading,
}: SkillCategoryItemsProps) {
    const { message } = App.useApp();
    const [categories, setCategories] = useState<SkillCategory[]>([]);
    const [loading, setLoadingState] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Refs track infinite scrolling state without causing extra renders
    const categoriesRef = useRef<SkillCategory[]>([]);
    const loadingRef = useRef(false);
    const pageRef = useRef(1);
    const totalCountRef = useRef<number | null>(null);
    const requestGenerationRef = useRef(0);
    const loadMoreRef = useRef<HTMLDivElement | null>(null);

    const loadCategories = useCallback(
        async function (pageToLoad: number, replace: boolean) {
            if (loadingRef.current) return;

            // Null totalCount means first request hasn't finished yet
            if (
                !replace &&
                totalCountRef.current !== null &&
                categoriesRef.current.length >= totalCountRef.current
            ) {
                return;
            }

            loadingRef.current = true;
            setLoadingState(true);
            onLoading(true);

            const requestGeneration = requestGenerationRef.current;
            const params: GetSkillCategoriesParams = {
                limit: 20,
                from: pageToLoad,
                sort: "title",
                dir: sortDirection ?? "asc",
            };

            if (searchTitle) params.title = searchTitle;

            try {
                const res = await getSkillCategories(params);

                if (requestGeneration !== requestGenerationRef.current) return;

                if (isApiError(res)) {
                    console.error("Failed to fetch skill categories:", res);

                    const msg =
                        typeof res.message === "string"
                            ? res.message
                            : "Something went wrong";

                    setError(msg);
                    message.error(msg);
                } else {
                    setError(null);

                    // Filter changes replace the old list, infinite scroll appends
                    const nextCategories = replace
                        ? res.data
                        : [...categoriesRef.current, ...res.data];

                    categoriesRef.current = nextCategories;
                    setCategories(nextCategories);
                    totalCountRef.current = res.totalCount;

                    pageRef.current = pageToLoad + 1;
                }
            } catch (error) {
                if (requestGeneration !== requestGenerationRef.current) return;

                console.error(
                    "Unexpected error while fetching skill categories:",
                    error,
                );

                const errorMessage = "Something went wrong. Please try again.";

                setError(errorMessage);
                message.error(errorMessage);
            } finally {
                if (requestGeneration === requestGenerationRef.current) {
                    loadingRef.current = false;
                    setLoadingState(false);
                    onLoading(false);
                }
            }
        },
        [message, onLoading, searchTitle, sortDirection],
    );

    function handleUpdate(updated: UpdatedSkillCategory) {
        const nextCategories = categoriesRef.current.map(function (cat) {
            if (cat.id !== updated.id) return cat;

            return { ...cat, ...updated };
        });

        categoriesRef.current = nextCategories;
        setCategories(nextCategories);
    }

    function handleDelete(id: string) {
        const nextCategories = categoriesRef.current.filter(
            (cat) => cat.id !== id,
        );

        categoriesRef.current = nextCategories;
        setCategories(nextCategories);

        if (totalCountRef.current !== null) {
            totalCountRef.current -= 1;
        }
    }

    // Every filter or refresh-key change restarts pagination
    useEffect(
        function () {
            requestGenerationRef.current += 1;
            loadingRef.current = false;
            pageRef.current = 1;
            totalCountRef.current = null;
            setError(null);

            loadCategories(1, true);

            return function () {
                requestGenerationRef.current += 1;
                loadingRef.current = false;
            };
        },
        [loadCategories, refreshKey],
    );

    // Recreate the observer after each load because a small page can keep the sentinel visible
    useEffect(
        function () {
            if (error) return;

            const target = loadMoreRef.current;

            if (!target) return;

            function handleIntersection(entries: IntersectionObserverEntry[]) {
                if (!entries[0].isIntersecting) return;

                if (
                    totalCountRef.current !== null &&
                    categoriesRef.current.length >= totalCountRef.current
                ) {
                    return;
                }

                loadCategories(pageRef.current, false);
            }

            const observer = new IntersectionObserver(handleIntersection, {
                rootMargin: "100px",
            });

            observer.observe(target);

            return function () {
                observer.disconnect();
            };
        },
        [error, loadCategories, categories.length],
    );

    return (
        <div className="relative pt-2 flex min-h-40 flex-col gap-4">
            {error ? <InlineError>{error}</InlineError> : null}

            {categories.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {categories.map(function (category) {
                        return (
                            <SkillCategoryCard
                                key={`skill-category-${category.id}`}
                                category={category}
                                onUpdate={handleUpdate}
                                onDelete={handleDelete}
                            />
                        );
                    })}
                </div>
            ) : null}

            {!loading && !error && categories.length === 0 ? (
                <div className="text-primary/70">No categories found.</div>
            ) : null}

            <div ref={loadMoreRef} className="h-1 w-full" />

            {loading ? (
                // Keep the loaded categories visible while the overlay covers them
                <div className="absolute rounded-md animate-pulse-soft duration-150 inset-0 z-10 flex cursor-not-allowed touch-none items-center justify-center bg-light-secondary/80" />
            ) : null}
        </div>
    );
}

export default SkillCategoryItems;
