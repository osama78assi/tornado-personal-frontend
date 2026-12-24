import { useCallback, useEffect, useRef, useState } from "react";
import { App, Button, Dropdown, Input } from "antd";
import { LuChevronDown } from "react-icons/lu";

import { getProjectCategories } from "../../../api/project";
import type {
    GetProjectCategoriesParams,
    ProjectCategory,
} from "../../../api/project/types";
import { isApiError } from "../../../api/types";
import InlineError from "../../util/InlineError";
import SelectableDropdownItem from "../../util/SelectableDropdownItem";

type ProjectCategoriesDropdownProps = {
    multipleChoice: boolean;
    selectedCategoryIds: string[];
    disabled?: boolean;
    showApply?: boolean;
    showReset?: boolean;
    onSelect?: (categoryIds: string[]) => void;
    onConfirm?: (categoryIds: string[]) => void;
    onReset?: () => void;
};

function ProjectCategoriesDropdown({
    multipleChoice,
    selectedCategoryIds: appliedCategoryIds,
    disabled = false,
    showApply = false,
    showReset = false,
    onSelect,
    onConfirm,
    onReset,
}: ProjectCategoriesDropdownProps) {
    const { message } = App.useApp();
    const [open, setOpen] = useState(false);
    const [categories, setCategories] = useState<ProjectCategory[]>([]);
    const [loadingCategories, setLoadingCategories] = useState(false);
    const [categoryError, setCategoryError] = useState<string | null>(null);
    const [searchInput, setSearchInput] = useState("");
    const [searchTitle, setSearchTitle] = useState("");
    const [selectedCategoryIds, setSelectedCategoryIds] =
        useState<string[]>(appliedCategoryIds);

    const categoriesRef = useRef<ProjectCategory[]>([]);
    const loadingRef = useRef(false);
    const pageRef = useRef(1);
    const totalCountRef = useRef<number | null>(null);
    const requestGenerationRef = useRef(0);
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const loadMoreRef = useRef<HTMLDivElement | null>(null);
    const openedFirstTime = useRef<boolean>(false);

    useEffect(
        function () {
            const timeout = window.setTimeout(function () {
                setSearchTitle(searchInput.trim());
            }, 300);

            return function () {
                window.clearTimeout(timeout);
            };
        },
        [searchInput],
    );

    useEffect(
        function () {
            if (disabled) setOpen(false);
        },
        [disabled],
    );

    const loadCategories = useCallback(
        async function (
            pageToLoad: number,
            replace: boolean,
            searchTitle?: string,
        ) {
            if (loadingRef.current) return;

            if (
                !replace &&
                totalCountRef.current !== null &&
                categoriesRef.current.length >= totalCountRef.current
            ) {
                return;
            }

            loadingRef.current = true;
            setLoadingCategories(true);

            const requestGeneration = requestGenerationRef.current;
            const params: GetProjectCategoriesParams = {
                limit: 10,
                from: pageToLoad,
            };

            if (searchTitle) params.title = searchTitle;

            try {
                const res = await getProjectCategories(params);

                if (requestGeneration !== requestGenerationRef.current) return;

                if (isApiError(res)) {
                    console.error("Failed to fetch project categories:", res);

                    const msg =
                        typeof res.message === "string"
                            ? res.message
                            : "Something went wrong";

                    setCategoryError(msg);
                    message.error(msg);
                } else {
                    setCategoryError(null);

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
                    "Unexpected error while fetching project categories:",
                    error,
                );

                const errorMessage = "Something went wrong. Please try again.";

                setCategoryError(errorMessage);
                message.error(errorMessage);
            } finally {
                if (requestGeneration === requestGenerationRef.current) {
                    loadingRef.current = false;
                    setLoadingCategories(false);
                }
            }
        },
        [message],
    );

    useEffect(
        function () {
            if (!open) return;

            if (openedFirstTime.current) return;

            openedFirstTime.current = true;

            requestGenerationRef.current += 1;
            loadingRef.current = false;
            categoriesRef.current = [];
            setCategories([]);
            pageRef.current = 1;
            totalCountRef.current = null;
            setCategoryError(null);

            loadCategories(1, true);
        },
        [open, loadCategories],
    );

    useEffect(
        function () {
            if (!openedFirstTime.current) return;

            requestGenerationRef.current += 1;
            loadingRef.current = false;
            categoriesRef.current = [];
            setCategories([]);
            pageRef.current = 1;
            totalCountRef.current = null;
            setCategoryError(null);

            loadCategories(1, true, searchTitle);
        },
        [searchTitle, loadCategories],
    );

    useEffect(
        function () {
            if (!open || categoryError) return;

            const target = loadMoreRef.current;
            const root = scrollContainerRef.current;

            if (!target || !root) return;

            function handleIntersection(entries: IntersectionObserverEntry[]) {
                if (!entries[0].isIntersecting) return;

                if (
                    totalCountRef.current !== null &&
                    categoriesRef.current.length >= totalCountRef.current
                ) {
                    return;
                }

                loadCategories(pageRef.current, false, searchTitle);
            }

            const observer = new IntersectionObserver(handleIntersection, {
                root,
                rootMargin: "60px",
            });

            observer.observe(target);

            return function () {
                observer.disconnect();
            };
        },
        [
            categories.length,
            categoryError,
            loadCategories,
            loadingCategories,
            open,
            searchTitle,
        ],
    );

    function handleCategoryToggle(categoryId: string, checked: boolean) {
        if (disabled) return;

        let nextCategoryIds: string[];

        if (multipleChoice) {
            nextCategoryIds = checked
                ? [...selectedCategoryIds, categoryId]
                : selectedCategoryIds.filter(function (id) {
                      return id !== categoryId;
                  });
        } else {
            nextCategoryIds = checked ? [categoryId] : [];
        }

        setSelectedCategoryIds(nextCategoryIds);

        if (onSelect) {
            onSelect(
                multipleChoice
                    ? [...nextCategoryIds]
                    : nextCategoryIds.slice(0, 1),
            );
        }
    }

    function handleApplyCategories() {
        if (disabled) return;

        if (onConfirm) {
            onConfirm(
                multipleChoice
                    ? [...selectedCategoryIds]
                    : selectedCategoryIds.slice(0, 1),
            );
        }

        setOpen(false);
    }

    function handleResetCategories() {
        if (disabled) return;

        setSelectedCategoryIds([]);

        if (onReset) onReset();
    }

    function handleOpenChange(nextOpen: boolean) {
        if (disabled) return;

        setOpen(nextOpen);
    }

    function renderPopup() {
        return (
            <div
                className="w-72 rounded-lg border border-highlight bg-light-secondary p-3 shadow-xl"
                onClick={function (event) {
                    event.stopPropagation();
                }}
            >
                <Input
                    allowClear
                    placeholder="Search categories"
                    value={searchInput}
                    disabled={disabled}
                    onChange={function (event) {
                        setSearchInput(event.target.value);
                    }}
                />

                <div
                    ref={scrollContainerRef}
                    className="mt-3 max-h-56 overflow-y-auto pr-1"
                >
                    {categoryError ? (
                        <InlineError onReload={() => setCategoryError(null)}>
                            {categoryError}
                        </InlineError>
                    ) : null}

                    {categories.length > 0 ? (
                        <div className="flex flex-col gap-1">
                            {categories.map(function (category) {
                                return (
                                    <SelectableDropdownItem
                                        key={`project-category-dropdown-${category.id}`}
                                        item={category}
                                        title={category.title}
                                        checked={selectedCategoryIds.includes(
                                            category.id,
                                        )}
                                        disabled={disabled}
                                        multipleChoice={multipleChoice}
                                        onToggle={handleCategoryToggle}
                                    />
                                );
                            })}
                        </div>
                    ) : null}

                    {!loadingCategories &&
                    !categoryError &&
                    categories.length === 0 ? (
                        <div className="px-2 py-3 text-sm text-primary/70">
                            No categories found.
                        </div>
                    ) : null}

                    <div ref={loadMoreRef} className="h-1 w-full" />

                    {loadingCategories ? (
                        <div className="flex justify-center py-2">
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-highlight border-t-primary" />
                        </div>
                    ) : null}
                </div>

                {showApply || showReset ? (
                    <div className="mt-3 flex gap-2">
                        {showReset ? (
                            <Button
                                className="flex-1 border-highlight! text-primary! hover:border-primary! hover:text-primary!"
                                disabled={
                                    disabled || selectedCategoryIds.length === 0
                                }
                                onClick={handleResetCategories}
                            >
                                Reset
                            </Button>
                        ) : null}

                        {showApply ? (
                            <Button
                                type="primary"
                                className="flex-1 bg-primary! hover:bg-primary-lighter!"
                                disabled={disabled}
                                onClick={handleApplyCategories}
                            >
                                Filter by categories
                            </Button>
                        ) : null}
                    </div>
                ) : null}
            </div>
        );
    }

    return (
        <Dropdown
            trigger={["click"]}
            open={open}
            disabled={disabled}
            placement="bottomLeft"
            popupRender={renderPopup}
            onOpenChange={handleOpenChange}
            getPopupContainer={(trigger) => trigger.parentElement!}
            styles={{ root: { width: "fit-content", minWidth: "fit-content" } }}
        >
            <div
                className={`flex h-8 min-w-40 items-center justify-between gap-2 rounded-md border border-highlight bg-light-secondary px-3 text-sm text-primary shadow-sm transition-colors ${
                    disabled
                        ? "cursor-not-allowed opacity-60"
                        : "cursor-pointer hover:border-primary"
                }`}
            >
                <span>
                    {appliedCategoryIds.length > 0
                        ? `Categories (${appliedCategoryIds.length})`
                        : "Categories"}
                </span>

                <LuChevronDown
                    className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                />
            </div>
        </Dropdown>
    );
}

export default ProjectCategoriesDropdown;
