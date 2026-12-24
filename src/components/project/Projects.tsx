import { useState } from "react";
import { Button, ConfigProvider, Grid, Input, Tooltip } from "antd";
import { LuArrowDownAZ, LuArrowUpAZ } from "react-icons/lu";
import type { ReactNode } from "react";

import ProjectItems from "./ProjectItems";
import ProjectsContext, {
    useProjectsContext,
    type ProjectSortDirection,
} from "./ProjectsContext";
import ProjectCategoriesDropdown from "./category/ProjectCategoriesDropdown";
import SkillsDropdown from "../skill/SkillsDropdown";

type ProjectsProps = {
    children: ReactNode;
    paginate?: boolean;
    limit?: number;
    isFeatured?: 0 | 1;
    refreshKey?: number;
};

function Projects({
    children,
    paginate = false,
    limit = 10,
    isFeatured,
    refreshKey = 0,
}: ProjectsProps) {
    const [loading, setLoading] = useState(false);
    const [localRefreshKey, setLocalRefreshKey] = useState(0);
    const [searchTitle, setSearchTitleState] = useState("");
    const [selectedCategoryIds, setSelectedCategoryIdsState] = useState<
        string[]
    >([]);
    const [selectedSkillIds, setSelectedSkillIdsState] = useState<string[]>([]);
    const [featuredFilter, setFeaturedFilter] = useState<0 | 1 | undefined>(
        isFeatured,
    );
    // Projects are always sorted by completion date — desc shows the most recently finished first
    const [sortDirection, setSortDirectionState] =
        useState<ProjectSortDirection>("desc");

    function setSearchTitle(next: string) {
        if (loading) return;

        setSearchTitleState(next);
    }

    function setSortDirection(next: ProjectSortDirection) {
        if (loading) return;

        setSortDirectionState(next);
    }

    function setSelectedCategoryIds(ids: string[]) {
        if (loading) return;

        setSelectedCategoryIdsState(ids);
    }

    function setSelectedSkillIds(ids: string[]) {
        if (loading) return;

        setSelectedSkillIdsState(ids);
    }

    function setIsFeatured(value: 0 | 1 | undefined) {
        if (loading) return;

        setFeaturedFilter(value);
    }

    function refreshProjects() {
        setLocalRefreshKey((k) => k + 1);
    }

    const combinedRefreshKey = refreshKey + localRefreshKey;

    return (
        <ProjectsContext.Provider
            value={{
                paginate,
                limit,
                loading,
                searchTitle,
                selectedCategoryIds,
                selectedSkillIds,
                isFeatured: featuredFilter,
                sortDirection,
                refreshKey: combinedRefreshKey,
                setLoading,
                setSearchTitle,
                setSelectedCategoryIds,
                setSelectedSkillIds,
                setIsFeatured,
                setSortDirection,
                refreshProjects,
            }}
        >
            {children}
        </ProjectsContext.Provider>
    );
}

function ProjectSort() {
    const { loading, sortDirection, setSortDirection } = useProjectsContext();

    function handleSortClick() {
        if (loading) return;

        setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    }

    const SortIcon = sortDirection === "asc" ? LuArrowUpAZ : LuArrowDownAZ;

    const tooltipContent =
        sortDirection === "asc"
            ? "Sort by completion date descending"
            : "Sort by completion date ascending";

    return (
        <Tooltip title={tooltipContent}>
            <Button
                aria-label={tooltipContent}
                icon={<SortIcon />}
                disabled={loading}
                type="primary"
                className="bg-primary! hover:bg-primary-lighter!"
                onClick={handleSortClick}
            />
        </Tooltip>
    );
}

function ProjectFilterPanel() {
    const {
        loading,
        searchTitle,
        setSearchTitle,
        selectedCategoryIds,
        setSelectedCategoryIds,
        setSelectedSkillIds,
        selectedSkillIds,
    } = useProjectsContext();
    const [searchInput, setSearchInput] = useState(searchTitle);
    const screen = Grid.useBreakpoint();

    let renderNextToSearch = false;

    if (!screen.lg) {
        renderNextToSearch = true;
    }

    function handleSearch(value: string) {
        if (loading) return;

        const next = value.trim();

        if (next !== searchTitle) setSearchTitle(next);
    }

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
                    Checkbox: {
                        colorPrimary: "var(--color-primary)",
                        colorPrimaryHover: "var(--color-primary)",
                    },
                    Radio: {
                        colorPrimary: "var(--color-primary)",
                        colorPrimaryHover: "var(--color-primary)",
                        colorPrimaryActive: "var(--color-primary)",
                    },
                },
            }}
        >
            <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:flex-wrap">
                <div
                    className={`min-w-0 flex-1 ${renderNextToSearch ? "flex justify-between gap-2" : ""}`}
                >
                    <Input.Search
                        allowClear
                        placeholder="Search by title"
                        value={searchInput}
                        disabled={loading}
                        onSearch={handleSearch}
                        onChange={function (event) {
                            setSearchInput(event.target.value);
                        }}
                    />

                    {renderNextToSearch ? <ProjectSort /> : null}
                </div>

                <ProjectCategoriesDropdown
                    multipleChoice
                    showApply
                    showReset
                    selectedCategoryIds={selectedCategoryIds}
                    disabled={loading}
                    onConfirm={setSelectedCategoryIds}
                    onReset={function () {
                        setSelectedCategoryIds([]);
                    }}
                />

                <SkillsDropdown
                    multipleChoice
                    showApply
                    showReset
                    selectedSkillIds={selectedSkillIds}
                    disabled={loading}
                    onConfirm={setSelectedSkillIds}
                    onReset={function () {
                        setSelectedSkillIds([]);
                    }}
                />

                {!renderNextToSearch ? <ProjectSort /> : null}

            </div>
        </ConfigProvider>
    );
}

// Attach compound children while keeping Projects as the single default export
export default Object.assign(Projects, {
    FilterPanel: ProjectFilterPanel,
    ProjectItems,
});
