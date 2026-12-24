import { createContext, useContext } from "react";

export type ProjectSortDirection = "asc" | "desc";

export type ProjectsContextValue = {
    paginate: boolean;
    limit: number;
    loading: boolean;
    searchTitle: string;
    selectedCategoryIds: string[];
    selectedSkillIds: string[];
    isFeatured: 0 | 1 | undefined;
    sortDirection: ProjectSortDirection;
    refreshKey: number;
    setLoading: (loading: boolean) => void;
    setSearchTitle: (title: string) => void;
    setSelectedCategoryIds: (ids: string[]) => void;
    setSelectedSkillIds: (ids: string[]) => void;
    setIsFeatured: (value: 0 | 1 | undefined) => void;
    setSortDirection: (direction: ProjectSortDirection) => void;
    refreshProjects: () => void;
};

const ProjectsContext = createContext<ProjectsContextValue | null>(null);

export function useProjectsContext() {
    const context = useContext(ProjectsContext);

    if (!context) throw new Error("useProjectsContext must be used inside Projects");

    return context;
}

export default ProjectsContext;
