import { createContext, useContext } from "react";

export type SkillSortDirection = "asc" | "desc";

export type SkillsContextValue = {
    paginate: boolean;
    limit: number;
    isFeatured: boolean;
    loading: boolean;
    categoryIds: string[];
    searchTitle: string;
    sortDirection: SkillSortDirection | null;
    refreshKey: number;
    setLoading: (loading: boolean) => void;
    setCategoryIds: (categoryIds: string[]) => void;
    setSearchTitle: (title: string) => void;
    setSortDirection: (direction: SkillSortDirection | null) => void;
    refreshSkills: () => void;
};

const SkillsContext = createContext<SkillsContextValue | null>(null);

export function useSkillsContext() {
    const context = useContext(SkillsContext);

    if (!context) throw new Error("useSkillsContext must be used inside Skills");

    return context;
}

export default SkillsContext;
