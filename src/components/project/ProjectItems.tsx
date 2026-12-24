import { useCallback, useEffect, useRef, useState } from "react";
import { App } from "antd";

import { getProjects } from "../../api/project";
import type { GetProjectsParams, Project } from "../../api/project/types";
import { isApiError } from "../../api/types";
import InlineError from "../util/InlineError";
import ProjectCard from "./ProjectCard";
import { useProjectsContext } from "./ProjectsContext";

function ProjectItems() {
    const { message } = App.useApp();
    const {
        paginate,
        limit,
        loading,
        setLoading,
        searchTitle,
        selectedCategoryIds,
        selectedSkillIds,
        isFeatured,
        sortDirection,
        refreshKey,
    } = useProjectsContext();
    const [projects, setProjects] = useState<Project[]>([]);
    const [error, setError] = useState<string | null>(null);

    const projectsRef = useRef<Project[]>([]);
    const loadingRef = useRef(false);
    const pageRef = useRef(1);
    const totalCountRef = useRef<number | null>(null);
    const requestGenerationRef = useRef(0);
    const loadMoreRef = useRef<HTMLDivElement | null>(null);

    const loadProjects = useCallback(
        async function (pageToLoad: number, replace: boolean) {
            if (loadingRef.current) return;

            if (
                !replace &&
                totalCountRef.current !== null &&
                projectsRef.current.length >= totalCountRef.current
            ) {
                return;
            }

            loadingRef.current = true;
            setLoading(true);

            const requestGeneration = requestGenerationRef.current;
            // Sorting by completion date is always active — the toggle only flips direction
            const params: GetProjectsParams = {
                limit,
                from: pageToLoad,
                sort: "completionDate",
                dir: sortDirection,
            };

            if (searchTitle) params.title = searchTitle;

            if (selectedCategoryIds.length > 0)
                params.categoryId = selectedCategoryIds;

            if (selectedSkillIds.length > 0) params.skillId = selectedSkillIds;

            if (isFeatured !== undefined) params.isFeatured = isFeatured;

            try {
                const res = await getProjects(params);

                if (requestGeneration !== requestGenerationRef.current) return;

                if (isApiError(res)) {
                    console.error("Failed to fetch projects:", res);

                    setError(
                        typeof res.message === "string"
                            ? res.message
                            : "Something went wrong",
                    );
                    message.error(res.message);
                } else {
                    setError(null);

                    const nextProjects = replace
                        ? res.data
                        : [...projectsRef.current, ...res.data];

                    projectsRef.current = nextProjects;
                    setProjects(nextProjects);
                    totalCountRef.current = res.totalCount;

                    pageRef.current = pageToLoad + 1;
                }
            } catch (error) {
                if (requestGeneration !== requestGenerationRef.current) return;

                console.error(
                    "Unexpected error while fetching projects:",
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
        [
            limit,
            message,
            searchTitle,
            selectedCategoryIds,
            selectedSkillIds,
            isFeatured,
            sortDirection,
            setLoading,
        ],
    );

    function handleDelete(id: string) {
        const nextProjects = projectsRef.current.filter((p) => p.id !== id);

        projectsRef.current = nextProjects;
        setProjects(nextProjects);
    }

    function handleUpdate(updated: Project) {
        const nextProjects = projectsRef.current.map(function (p) {
            if (p.id !== updated.id) return p;

            return { ...p, ...updated };
        });

        projectsRef.current = nextProjects;
        setProjects(nextProjects);
    }

    useEffect(
        function () {
            requestGenerationRef.current += 1;
            loadingRef.current = false;
            pageRef.current = 1;
            totalCountRef.current = null;
            setError(null);

            loadProjects(1, true);

            return function () {
                requestGenerationRef.current += 1;
                loadingRef.current = false;
            };
        },
        [loadProjects, refreshKey],
    );

    useEffect(
        function () {
            if (!paginate || error) return;

            const target = loadMoreRef.current;

            if (!target) return;

            function handleIntersection(entries: IntersectionObserverEntry[]) {
                if (!entries[0].isIntersecting) return;

                if (
                    totalCountRef.current !== null &&
                    projectsRef.current.length >= totalCountRef.current
                ) {
                    return;
                }

                loadProjects(pageRef.current, false);
            }

            const observer = new IntersectionObserver(handleIntersection, {
                rootMargin: "100px",
            });

            observer.observe(target);

            return function () {
                observer.disconnect();
            };
        },
        [error, loadProjects, loading, paginate, projects.length],
    );

    return (
        <div className="relative pt-2 flex min-h-40 flex-col gap-4">
            {error ? <InlineError>{error}</InlineError> : null}

            {projects.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {projects.map(function (project) {
                        return (
                            <ProjectCard
                                key={`project-${project.id}`}
                                project={project}
                                onDelete={handleDelete}
                                onUpdate={handleUpdate}
                            />
                        );
                    })}
                </div>
            ) : null}

            {!loading && !error && projects.length === 0 ? (
                <div className="text-primary/70">No projects found.</div>
            ) : null}

            {paginate ? <div ref={loadMoreRef} className="h-1 w-full" /> : null}

            {loading ? (
                <div className="absolute rounded-md animate-pulse-soft duration-150 inset-0 z-10 flex cursor-not-allowed touch-none items-center justify-center bg-light-secondary/80" />
            ) : null}
        </div>
    );
}

export default ProjectItems;
