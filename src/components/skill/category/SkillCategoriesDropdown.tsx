import { useCallback, useEffect, useRef, useState } from "react";
import { App, Button, Dropdown, Input } from "antd";
import { LuChevronDown } from "react-icons/lu";

import { getSkillCategories } from "../../../api/skill";
import type {
    GetSkillCategoriesParams,
    SkillCategory as SkillCategoryData,
} from "../../../api/skill/types";
import { isApiError } from "../../../api/types";
import InlineError from "../../util/InlineError";
import SelectableDropdownItem from "../../util/SelectableDropdownItem";

type SkillCategoriesDropdownProps = {
    multipleChoice: boolean;
    selectedCategoryIds: string[];
    disabled?: boolean;
    showApply?: boolean;
    showReset?: boolean;
    onSelect?: (categoryIds: string[]) => void;
    onConfirm?: (categoryIds: string[]) => void;
    onReset?: () => void;
};

function SkillCategoriesDropdown({
    multipleChoice,
    selectedCategoryIds: appliedCategoryIds,
    disabled = false,
    showApply = false,
    showReset = false,
    onSelect,
    onConfirm,
    onReset,
}: SkillCategoriesDropdownProps) {
    const { message } = App.useApp();
    const [open, setOpen] = useState(false);
    const [categories, setCategories] = useState<SkillCategoryData[]>([]);
    const [loadingCategories, setLoadingCategories] = useState(false);
    const [categoryError, setCategoryError] = useState<string | null>(null);
    const [searchInput, setSearchInput] = useState("");
    const [searchTitle, setSearchTitle] = useState("");
    const [selectedCategoryIds, setSelectedCategoryIds] =
        useState<string[]>(appliedCategoryIds);

    // Refs track category pagination without rerendering the dropdown on every page change
    // Ref is used because its update is synchronized and there is no stale state will happen here
    const categoriesRef = useRef<SkillCategoryData[]>([]);
    const loadingRef = useRef(false);
    const pageRef = useRef(1);
    const totalCountRef = useRef<number | null>(null);
    const requestGenerationRef = useRef(0);
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const loadMoreRef = useRef<HTMLDivElement | null>(null);

    // To not reload the categories after initial open
    const opendFirstTime = useRef<boolean>(false);

    useEffect(
        function () {
            // Debounce the input so category searching stays server-side without flooding the API
            const timeout = window.setTimeout(function () {
                setSearchTitle(searchInput.trim());
            }, 300);

            // When the user types so fast, the old timeout to update the title will be cleared before it runs
            return function () {
                window.clearTimeout(timeout);
            };
        },
        [searchInput],
    );

    useEffect(
        function () {
            // Close the dropdown because category actions are disabled during the parent request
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
            // Prevent duplicated category requests while another request is running
            if (loadingRef.current) return;

            // Null totalCount means the first request did not finish yet, so more data may exist
            if (
                !replace &&
                totalCountRef.current !== null &&
                categoriesRef.current.length >= totalCountRef.current
            ) {
                return;
            }

            loadingRef.current = true;
            setLoadingCategories(true);

            // The generation prevents an older search response from replacing newer results
            const requestGeneration = requestGenerationRef.current;
            const params: GetSkillCategoriesParams = {
                limit: 10,
                from: pageToLoad,
            };

            // The backend applies this title search before pagination and counting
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

                    setCategoryError(msg);
                    message.error(msg);
                } else {
                    setCategoryError(null);

                    // Opening or searching replaces results, while scrolling appends the next page
                    const nextCategories = replace
                        ? res.data
                        : [...categoriesRef.current, ...res.data];

                    categoriesRef.current = nextCategories;
                    setCategories(nextCategories);
                    totalCountRef.current = res.totalCount;

                    // Move to the next category page only after the current page succeeds
                    pageRef.current = pageToLoad + 1;
                }
            } catch (error) {
                if (requestGeneration !== requestGenerationRef.current) return;

                console.error(
                    "Unexpected error while fetching skill categories:",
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

            // When this is not the first open, keep the loaded categories in memory
            if (opendFirstTime.current) return;

            // On first open update the ref to track it
            opendFirstTime.current = true;

            // Opening the dropdown restarts category pagination before fetching page one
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
            // Do not fetch before the first open because this effect also runs on mount
            if (!opendFirstTime.current) return;

            // Changing the server-side search restarts category pagination before fetching page one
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

    // Recreate the observer after each load because short category pages can keep the sentinel visible
    useEffect(
        function () {
            if (!open || categoryError) return;

            const target = loadMoreRef.current;
            const root = scrollContainerRef.current;

            if (!target || !root) return;

            function handleIntersection(entries: IntersectionObserverEntry[]) {
                // Fetch the next category page when the bottom of the custom dropdown is visible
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
                // Restrict observation to the scrollable category list instead of the page viewport
                root,
                rootMargin: "60px",
            });

            observer.observe(target);

            return function () {
                // Remove the old observer before the category list or loading state changes it again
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
                : selectedCategoryIds.filter(function (currentId) {
                      return currentId !== categoryId;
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

        // Clearing the internal selection unchecks the items; the parent resets
        // its own state through the callback
        setSelectedCategoryIds([]);

        if (onReset) onReset();
    }

    function handleOpenChange(nextOpen: boolean) {
        if (disabled) return;

        setOpen(nextOpen);
    }

    function renderPopup() {
        return (
            // Stopping click propagation keeps Dropdown from closing while using the custom controls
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
                                        key={`skill-category${category.id}`}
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

                    {/* This sentinel drives infinite scrolling inside the custom category list */}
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

export default SkillCategoriesDropdown;
