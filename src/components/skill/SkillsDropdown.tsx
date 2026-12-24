import { useCallback, useEffect, useRef, useState } from "react";
import { App, Button, Dropdown, Input } from "antd";
import { LuChevronDown } from "react-icons/lu";

import { getSkills } from "../../api/skill";
import type { GetSkillsParams, Skill } from "../../api/skill/types";
import { isApiError } from "../../api/types";
import InlineError from "../util/InlineError";
import SelectableDropdownItem from "../util/SelectableDropdownItem";

type SkillsDropdownProps = {
    multipleChoice: boolean;
    selectedSkillIds: string[];
    disabled?: boolean;
    showApply?: boolean;
    showReset?: boolean;
    itemsMaxHeight?: string;
    onSelect?: (skillIds: string[]) => void;
    onConfirm?: (skillIds: string[]) => void;
    onReset?: () => void;
};

function SkillsDropdown({
    multipleChoice,
    selectedSkillIds: appliedSkillIds,
    disabled = false,
    showApply = false,
    showReset = false,
    itemsMaxHeight = "14rem",
    onSelect,
    onConfirm,
    onReset,
}: SkillsDropdownProps) {
    const { message } = App.useApp();
    const [open, setOpen] = useState(false);
    const [skills, setSkills] = useState<Skill[]>([]);
    const [loadingSkills, setLoadingSkills] = useState(false);
    const [skillError, setSkillError] = useState<string | null>(null);
    const [searchInput, setSearchInput] = useState("");
    const [searchTitle, setSearchTitle] = useState("");
    const [selectedSkillIds, setSelectedSkillIds] =
        useState<string[]>(appliedSkillIds);

    // Refs track skill pagination without rerendering the dropdown on every page change
    const skillsRef = useRef<Skill[]>([]);
    const loadingRef = useRef(false);
    const pageRef = useRef(1);
    const totalCountRef = useRef<number | null>(null);
    const requestGenerationRef = useRef(0);
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const loadMoreRef = useRef<HTMLDivElement | null>(null);

    // To not reload the skills after initial open
    const openedFirstTime = useRef<boolean>(false);

    useEffect(
        function () {
            // Debounce the input so skill searching stays server-side without flooding the API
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

    const loadSkills = useCallback(
        async function (
            pageToLoad: number,
            replace: boolean,
            searchTitle?: string,
        ) {
            if (loadingRef.current) return;

            if (
                !replace &&
                totalCountRef.current !== null &&
                skillsRef.current.length >= totalCountRef.current
            ) {
                return;
            }

            loadingRef.current = true;
            setLoadingSkills(true);

            const requestGeneration = requestGenerationRef.current;
            const params: GetSkillsParams = {
                limit: 10,
                from: pageToLoad,
            };

            if (searchTitle) params.title = searchTitle;

            try {
                const res = await getSkills(params);

                if (requestGeneration !== requestGenerationRef.current) return;

                if (isApiError(res)) {
                    console.error("Failed to fetch skills:", res);

                    const msg =
                        typeof res.message === "string"
                            ? res.message
                            : "Something went wrong";

                    setSkillError(msg);
                    message.error(msg);
                } else {
                    setSkillError(null);

                    const nextSkills = replace
                        ? res.data
                        : [...skillsRef.current, ...res.data];

                    skillsRef.current = nextSkills;
                    setSkills(nextSkills);
                    totalCountRef.current = res.totalCount;

                    pageRef.current = pageToLoad + 1;
                }
            } catch (error) {
                if (requestGeneration !== requestGenerationRef.current) return;

                console.error("Unexpected error while fetching skills:", error);

                const errorMessage = "Something went wrong. Please try again.";

                setSkillError(errorMessage);
                message.error(errorMessage);
            } finally {
                if (requestGeneration === requestGenerationRef.current) {
                    loadingRef.current = false;
                    setLoadingSkills(false);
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
            skillsRef.current = [];
            setSkills([]);
            pageRef.current = 1;
            totalCountRef.current = null;
            setSkillError(null);

            loadSkills(1, true);
        },
        [open, loadSkills],
    );

    useEffect(
        function () {
            if (!openedFirstTime.current) return;

            requestGenerationRef.current += 1;
            loadingRef.current = false;
            skillsRef.current = [];
            setSkills([]);
            pageRef.current = 1;
            totalCountRef.current = null;
            setSkillError(null);

            loadSkills(1, true, searchTitle);
        },
        [searchTitle, loadSkills],
    );

    // Recreate the observer after each load because short skill pages can keep the sentinel visible
    useEffect(
        function () {
            if (!open || skillError) return;

            const target = loadMoreRef.current;
            const root = scrollContainerRef.current;

            if (!target || !root) return;

            function handleIntersection(entries: IntersectionObserverEntry[]) {
                if (!entries[0].isIntersecting) return;

                if (
                    totalCountRef.current !== null &&
                    skillsRef.current.length >= totalCountRef.current
                ) {
                    return;
                }

                loadSkills(pageRef.current, false, searchTitle);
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
            skills.length,
            skillError,
            loadSkills,
            loadingSkills,
            open,
            searchTitle,
        ],
    );

    function handleSkillToggle(skillId: string, checked: boolean) {
        if (disabled) return;

        let nextSkillIds: string[];

        if (multipleChoice) {
            nextSkillIds = checked
                ? [...selectedSkillIds, skillId]
                : selectedSkillIds.filter(function (id) {
                      return id !== skillId;
                  });
        } else {
            nextSkillIds = checked ? [skillId] : [];
        }

        setSelectedSkillIds(nextSkillIds);

        if (onSelect) {
            onSelect(
                multipleChoice ? [...nextSkillIds] : nextSkillIds.slice(0, 1),
            );
        }
    }

    function handleApplySkills() {
        if (disabled) return;

        if (onConfirm) {
            onConfirm(
                multipleChoice
                    ? [...selectedSkillIds]
                    : selectedSkillIds.slice(0, 1),
            );
        }

        setOpen(false);
    }

    function handleResetSkills() {
        if (disabled) return;

        // Clearing the internal selection unchecks the items; the parent resets
        // its own state through the callback
        setSelectedSkillIds([]);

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
                    placeholder="Search skills"
                    value={searchInput}
                    disabled={disabled}
                    onChange={function (event) {
                        setSearchInput(event.target.value);
                    }}
                />

                <div
                    ref={scrollContainerRef}
                    className="mt-3 overflow-y-auto pr-1"
                    style={{ maxHeight: itemsMaxHeight }}
                >
                    {skillError ? (
                        <InlineError onReload={() => setSkillError(null)}>
                            {skillError}
                        </InlineError>
                    ) : null}

                    {skills.length > 0 ? (
                        <div className="flex flex-col gap-1">
                            {skills.map(function (skill) {
                                return (
                                    <SelectableDropdownItem
                                        key={`skill-dropdown-${skill.id}`}
                                        item={skill}
                                        title={skill.title}
                                        checked={selectedSkillIds.includes(
                                            skill.id,
                                        )}
                                        disabled={disabled}
                                        multipleChoice={multipleChoice}
                                        onToggle={handleSkillToggle}
                                    />
                                );
                            })}
                        </div>
                    ) : null}

                    {!loadingSkills && !skillError && skills.length === 0 ? (
                        <div className="px-2 py-3 text-sm text-primary/70">
                            No skills found.
                        </div>
                    ) : null}

                    {/* Sentinel drives infinite scrolling inside the custom skill list */}
                    <div ref={loadMoreRef} className="h-1 w-full" />

                    {loadingSkills ? (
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
                                    disabled || selectedSkillIds.length === 0
                                }
                                onClick={handleResetSkills}
                            >
                                Reset
                            </Button>
                        ) : null}

                        {showApply ? (
                            <Button
                                type="primary"
                                className="flex-1 bg-primary! hover:bg-primary-lighter!"
                                disabled={disabled}
                                onClick={handleApplySkills}
                            >
                                Apply skills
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
                    {appliedSkillIds.length > 0
                        ? `Skills (${appliedSkillIds.length})`
                        : "Skills"}
                </span>

                <LuChevronDown
                    className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                />
            </div>
        </Dropdown>
    );
}

export default SkillsDropdown;
