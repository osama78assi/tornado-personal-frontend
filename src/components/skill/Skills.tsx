import { useState } from "react";
import { ConfigProvider } from "antd";
import type { ReactNode } from "react";

import SkillsContext from "./SkillsContext";
import type { SkillSortDirection } from "./SkillsContext";
import { useSkillsContext } from "./SkillsContext";
import SkillCategoriesDropdown from "./category/SkillCategoriesDropdown";
import SkillItems from "./SkillItems";
import SkillSearch from "./SkillSearch";
import SkillSort from "./SkillSort";

type SkillsProps = {
    children: ReactNode;
    paginate?: boolean;
    limit?: number;
    isFeatured?: boolean;
    refreshKey?: number;
};

function Skills({
    children,
    paginate = false,
    limit = 10,
    isFeatured = false,
    refreshKey = 0,
}: SkillsProps) {
    // The root owns the applied filters so every compound child reads the same request state
    const [loading, setLoading] = useState(false);
    const [localRefreshKey, setLocalRefreshKey] = useState(0);
    const [categoryIds, setCategoryIdsState] = useState<string[]>([]);
    const [searchTitle, setSearchTitleState] = useState("");
    const [sortDirection, setSortDirectionState] =
        useState<SkillSortDirection | null>(null);

    function setCategoryIds(nextCategoryIds: string[]) {
        // Ignore category changes while the skills request is running
        if (loading) return;

        setCategoryIdsState(nextCategoryIds);
    }

    function setSearchTitle(nextSearchTitle: string) {
        // Ignore search changes while the skills request is running
        if (loading) return;

        setSearchTitleState(nextSearchTitle);
    }

    function setSortDirection(nextSortDirection: SkillSortDirection | null) {
        // Ignore sort changes while the skills request is running
        if (loading) return;

        setSortDirectionState(nextSortDirection);
    }

    function refreshSkills() {
        // Internal mutations refresh page one without resetting the active filters
        setLocalRefreshKey((currentKey) => currentKey + 1);
    }

    const combinedRefreshKey = refreshKey + localRefreshKey;

    return (
        // The provider exposes the initial props and applied filters to subscribed children
        <SkillsContext.Provider
            value={{
                paginate,
                limit,
                isFeatured,
                loading,
                categoryIds,
                searchTitle,
                sortDirection,
                refreshKey: combinedRefreshKey,
                setLoading,
                setCategoryIds,
                setSearchTitle,
                setSortDirection,
                refreshSkills,
            }}
        >
            {children}
        </SkillsContext.Provider>
    );
}

function SkillPanel() {
    const { loading, categoryIds, setCategoryIds } = useSkillsContext();

    return (
        // Consumers can render this complete controls group or omit it entirely
        <ConfigProvider
            theme={{
                components: {
                    Button: {
                        defaultHoverBorderColor: "var(--color-primary)",
                        defaultHoverColor: "var(--color-primary)",
                    },
                    Checkbox: {
                        colorPrimary: "var(--color-primary)",
                        colorPrimaryHover: "var(--color-primary)",
                    },
                    Input: {
                        activeBorderColor: "var(--color-primary)",
                        hoverBorderColor: "var(--color-primary)",
                    },
                    Radio: {
                        colorPrimary: "var(--color-primary)",
                        colorPrimaryHover: "var(--color-primary)",
                        colorPrimaryActive: "var(--color-primary)",
                    },
                },
            }}
        >
            <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
                <div className="min-w-0 flex-1">
                    <SkillSearch />
                </div>

                <div className="flex items-center justify-between gap-2">
                    <SkillCategoriesDropdown
                        multipleChoice
                        showApply
                        selectedCategoryIds={categoryIds}
                        disabled={loading}
                        onConfirm={setCategoryIds}
                        showReset
                        onReset={() => {
                            setCategoryIds([]);
                        }}
                    />
                    <SkillSort />
                </div>
            </div>
        </ConfigProvider>
    );
}

// Attach the compound children while keeping Skills as the single default export
export default Object.assign(Skills, {
    SkillItems,
    SkillPanel,
});
