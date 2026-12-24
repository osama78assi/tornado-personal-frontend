import { useState } from "react";
import { Button, ConfigProvider, Input, Tooltip } from "antd";
import { LuArrowDownAZ, LuArrowUpAZ, LuArrowUpDown } from "react-icons/lu";

import ProjectCategoryCreateButton from "./ProjectCategoryCreateButton";
import ProjectCategoryItems from "./ProjectCategoryItems";
import Authenticated from "../../auth/Authenticated";

function ProjectCategoriesSection() {
    const [loading, setLoading] = useState(false);
    const [searchInput, setSearchInput] = useState("");
    const [searchTitle, setSearchTitle] = useState("");
    const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(
        null,
    );
    const [refreshKey, setRefreshKey] = useState(0);

    function handleSearch(value: string) {
        if (loading) return;

        const next = value.trim();

        if (next !== searchTitle) setSearchTitle(next);
    }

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

    function handleCreated() {
        // Refresh page one to include the new category
        setRefreshKey((prev) => prev + 1);
    }

    const SortIcon =
        sortDirection === "asc"
            ? LuArrowUpAZ
            : sortDirection === "desc"
              ? LuArrowDownAZ
              : LuArrowUpDown;

    const sortTooltip =
        sortDirection === null
            ? "Sort by title ascending"
            : sortDirection === "asc"
              ? "Sort by title descending"
              : "Reset to default sorting";

    return (
        <div className="rounded-lg p-6 border border-highlight shadow-lg bg-light-secondary">
            <h2 className="relative text-2xl font-semibold text-primary mb-6 pb-3 after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-primary">
                Project Categories
            </h2>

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
                <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
                    <div className="min-w-0 flex-1">
                        <Input.Search
                            allowClear
                            placeholder="Search categories"
                            value={searchInput}
                            disabled={loading}
                            onSearch={handleSearch}
                            onChange={function (event) {
                                setSearchInput(event.target.value);
                            }}
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <Tooltip title={sortTooltip}>
                            <Button
                                aria-label={sortTooltip}
                                icon={<SortIcon />}
                                disabled={loading}
                                type={sortDirection ? "primary" : "default"}
                                className={
                                    sortDirection
                                        ? "bg-primary! hover:bg-primary-lighter!"
                                        : ""
                                }
                                onClick={handleSortClick}
                            />
                        </Tooltip>

                        <Authenticated>
                            <ProjectCategoryCreateButton
                                onCreated={handleCreated}
                            />
                        </Authenticated>
                    </div>
                </div>
            </ConfigProvider>

            <ProjectCategoryItems
                searchTitle={searchTitle}
                sortDirection={sortDirection}
                refreshKey={refreshKey}
                onLoading={setLoading}
            />
        </div>
    );
}

export default ProjectCategoriesSection;
