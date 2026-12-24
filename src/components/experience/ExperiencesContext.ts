import { createContext, useContext } from "react";

export type ExperienceSortDirection = "asc" | "desc";

export type ExperiencesContextValue = {
    paginate: boolean;
    limit: number;
    loading: boolean;
    searchDesignation: string;
    sortDirection: ExperienceSortDirection | null;
    refreshKey: number;
    setLoading: (loading: boolean) => void;
    setSearchDesignation: (designation: string) => void;
    setSortDirection: (direction: ExperienceSortDirection | null) => void;
    refreshExperiences: () => void;
};

const ExperiencesContext = createContext<ExperiencesContextValue | null>(null);

export function useExperiencesContext() {
    const context = useContext(ExperiencesContext);

    if (!context) throw new Error("useExperiencesContext must be used inside Experiences");

    return context;
}

export default ExperiencesContext;
