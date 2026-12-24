import { useState } from "react";
import { Button, ConfigProvider, Input, Tooltip } from "antd";
import { LuArrowDownAZ, LuArrowUpAZ, LuArrowUpDown } from "react-icons/lu";
import type { ReactNode } from "react";

import ExperienceItems from "./ExperienceItems";
import ExperiencesContext, {
    useExperiencesContext,
    type ExperienceSortDirection,
} from "./ExperiencesContext";

type ExperiencesProps = {
    children: ReactNode;
    paginate?: boolean;
    limit?: number;
    initialSortDirection?: ExperienceSortDirection | null;
    refreshKey?: number;
};

function Experiences({
    children,
    paginate = false,
    limit = 10,
    initialSortDirection = null,
    refreshKey = 0,
}: ExperiencesProps) {
    const [loading, setLoading] = useState(false);
    const [localRefreshKey, setLocalRefreshKey] = useState(0);
    const [searchDesignation, setSearchDesignationState] = useState("");
    const [sortDirection, setSortDirectionState] =
        useState<ExperienceSortDirection | null>(initialSortDirection);

    function setSearchDesignation(next: string) {
        if (loading) return;

        setSearchDesignationState(next);
    }

    function setSortDirection(next: ExperienceSortDirection | null) {
        if (loading) return;

        setSortDirectionState(next);
    }

    function refreshExperiences() {
        setLocalRefreshKey((k) => k + 1);
    }

    const combinedRefreshKey = refreshKey + localRefreshKey;

    return (
        <ExperiencesContext.Provider
            value={{
                paginate,
                limit,
                loading,
                searchDesignation,
                sortDirection,
                refreshKey: combinedRefreshKey,
                setLoading,
                setSearchDesignation,
                setSortDirection,
                refreshExperiences,
            }}
        >
            {children}
        </ExperiencesContext.Provider>
    );
}

function ExperienceSearch() {
    const { loading, searchDesignation, setSearchDesignation } =
        useExperiencesContext();
    const [searchInput, setSearchInput] = useState(searchDesignation);

    function handleSearch(value: string) {
        if (loading) return;

        const next = value.trim();

        if (next !== searchDesignation) setSearchDesignation(next);
    }

    return (
        <Input.Search
            allowClear
            placeholder="Search by designation"
            value={searchInput}
            disabled={loading}
            onSearch={handleSearch}
            onChange={function (event) {
                setSearchInput(event.target.value);
            }}
        />
    );
}

function ExperienceSort() {
    const { loading, sortDirection, setSortDirection } = useExperiencesContext();

    function handleSortClick() {
        if (loading) return;

        if (sortDirection === null) {
            setSortDirection("asc");
        } else if (sortDirection === "asc") {
            setSortDirection("desc");
        } else {
            setSortDirection(null);
        }
    }

    const SortIcon =
        sortDirection === "asc"
            ? LuArrowUpAZ
            : sortDirection === "desc"
              ? LuArrowDownAZ
              : LuArrowUpDown;

    const tooltipContent =
        sortDirection === null
            ? "Sort by start date ascending"
            : sortDirection === "asc"
              ? "Sort by start date descending"
              : "Reset to default sorting";

    return (
        <Tooltip title={tooltipContent}>
            <Button
                aria-label={tooltipContent}
                icon={<SortIcon />}
                disabled={loading}
                type={sortDirection ? "primary" : "default"}
                className={
                    sortDirection ? "bg-primary! hover:bg-primary-lighter!" : ""
                }
                onClick={handleSortClick}
            />
        </Tooltip>
    );
}

function ExperiencePanel() {
    return (
        <ConfigProvider
            theme={{
                components: {
                    Button: {
                        defaultHoverBorderColor: "var(--color-primary)",
                        defaultHoverColor: "var(--color-primary)",
                    },
                    Input: {
                        activeBorderColor: "var(--color-primary)",
                        hoverBorderColor: "var(--color-primary)",
                    },
                },
            }}
        >
            <div className="mb-4 flex gap-3 flex-row items-center">
                <div className="min-w-0 flex-1">
                    <ExperienceSearch />
                </div>

                <div className="flex items-center justify-end">
                    <ExperienceSort />
                </div>
            </div>
        </ConfigProvider>
    );
}

// Attach compound children while keeping Experiences as the single default export
export default Object.assign(Experiences, {
    ExperiencePanel,
    ExperienceItems,
});
