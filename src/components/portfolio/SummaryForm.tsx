import { useState } from "react";
import { App, Button, ConfigProvider, Input } from "antd";
import { LuPlus, LuTrash2 } from "react-icons/lu";

import { createAboutMe, updateAboutMe } from "../../api/aboutMe";
import type {
    AboutMe,
    AboutMePayload,
    UpdateAboutMePayload,
} from "../../api/aboutMe/types";
import { isApiError } from "../../api/types";
import MarkdownEditor from "../util/MarkdownEditor";

type SummaryFormProps = {
    defaultValues?: AboutMe;
    closeModal: () => void;
    onCreate?: (aboutMe: AboutMe) => void;
    onUpdate?: (aboutMe: AboutMe) => void;
};

function normalizeDesignations(values: string[]) {
    return values.map(function (value) {
        return value.trim();
    });
}

function sameDesignations(first: string[], second: string[]) {
    if (first.length !== second.length) return false;

    return first.every(function (designation, index) {
        return designation === second[index];
    });
}

function SummaryForm({
    defaultValues,
    closeModal,
    onCreate,
    onUpdate,
}: SummaryFormProps) {
    const { message } = App.useApp();
    const [summary, setSummary] = useState(defaultValues?.summary ?? "");
    const [designations, setDesignations] = useState<string[]>(
        defaultValues?.designations ?? [""],
    );
    const [submitting, setSubmitting] = useState(false);

    function addDesignation() {
        setDesignations((currentDesignations) => [
            ...currentDesignations,
            "",
        ]);
    }

    function updateDesignation(index: number, value: string) {
        setDesignations((currentDesignations) => {
            return currentDesignations.map(function (designation, currentIndex) {
                return currentIndex === index ? value : designation;
            });
        });
    }

    function removeDesignation(index: number) {
        setDesignations((currentDesignations) => {
            return currentDesignations.filter(function (_designation, currentIndex) {
                return currentIndex !== index;
            });
        });
    }

    async function handleSubmit() {
        const trimmedSummary = summary.trim();
        const trimmedDesignations = normalizeDesignations(designations);

        if (!trimmedSummary) {
            message.error("Summary is required.");

            return;
        }

        if (
            trimmedDesignations.length === 0 ||
            trimmedDesignations.some(function (designation) {
                return !designation;
            })
        ) {
            message.error("At least one non-empty designation is required.");

            return;
        }

        if (
            trimmedDesignations.some(function (designation) {
                return designation.length > 255;
            })
        ) {
            message.error("Each designation must be at most 255 characters.");

            return;
        }

        if (defaultValues) {
            const payload: UpdateAboutMePayload = {};

            if (trimmedSummary !== defaultValues.summary.trim()) {
                payload.summary = trimmedSummary;
            }

            if (
                !sameDesignations(
                    trimmedDesignations,
                    normalizeDesignations(defaultValues.designations),
                )
            ) {
                // The API replaces the full array, so send the complete new shape
                payload.designations = trimmedDesignations;
            }

            if (Object.keys(payload).length === 0) {
                closeModal();

                return;
            }

            setSubmitting(true);

            try {
                const res = await updateAboutMe(payload);

                if (isApiError(res)) {
                    console.error("Failed to update about me:", res);

                    message.error(
                        typeof res.message === "string"
                            ? res.message
                            : "Something went wrong",
                    );
                } else {
                    message.success(res.message);

                    const updatedAboutMe: AboutMe = {
                        ...defaultValues,
                        ...res.data,
                    };

                    if (onUpdate) onUpdate(updatedAboutMe);

                    closeModal();
                }
            } catch (error) {
                console.error("Unexpected error while updating about me:", error);

                message.error("Something went wrong. Please try again.");
            } finally {
                setSubmitting(false);
            }

            return;
        }

        const payload: AboutMePayload = {
            designations: trimmedDesignations,
            summary: trimmedSummary,
        };

        setSubmitting(true);

        try {
            const res = await createAboutMe(payload);

            if (isApiError(res)) {
                console.error("Failed to create about me:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);

                if (onCreate) onCreate(res.data);

                closeModal();
            }
        } catch (error) {
            console.error("Unexpected error while creating about me:", error);

            message.error("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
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
                },
            }}
        >
            <div className="flex flex-col gap-5 pt-2">
                <div>
                    {/* <p className="text-primary font-medium mb-2">Summary</p> */}

                    <MarkdownEditor
                        value={summary}
                        onChange={setSummary}
                        defaultMode="both"
                        classes={{
                            editor: "min-h-48 max-h-[70dvh]",
                            preview: "min-h-48 max-h-[60dvh]",
                        }}
                        placeholder="Write your summary here..."
                    />
                </div>

                <div>
                    <p className="text-primary font-medium mb-2">Designations</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {designations.map(function (designation, index) {
                            return (
                                <div
                                    key={`summary-designation-input-${index}`}
                                    className="flex items-center gap-2"
                                >
                                    <Input
                                        value={designation}
                                        placeholder="Software Engineer"
                                        maxLength={255}
                                        disabled={submitting}
                                        className="rounded-lg"
                                        onChange={function (event) {
                                            updateDesignation(index, event.target.value);
                                        }}
                                    />

                                    <Button
                                        type="text"
                                        danger
                                        icon={<LuTrash2 />}
                                        aria-label={`Remove designation ${index + 1}`}
                                        disabled={submitting || designations.length === 1}
                                        onClick={function () {
                                            removeDesignation(index);
                                        }}
                                    />
                                </div>
                            );
                        })}
                    </div>

                    <Button
                        type="dashed"
                        icon={<LuPlus />}
                        disabled={submitting}
                        className="mt-3 border-highlight! text-primary! hover:border-primary! hover:text-primary!"
                        onClick={addDesignation}
                    >
                        Add designation
                    </Button>
                </div>

                <div className="flex justify-end gap-2">
                    <Button onClick={closeModal} disabled={submitting}>
                        Cancel
                    </Button>

                    <Button
                        type="primary"
                        loading={submitting}
                        className="bg-primary! hover:bg-primary-lighter!"
                        onClick={handleSubmit}
                    >
                        {defaultValues ? "Update" : "Create"}
                    </Button>
                </div>
            </div>
        </ConfigProvider>
    );
}

export default SummaryForm;
