import { useState } from "react";
import { App, Button, ConfigProvider } from "antd";

import { getExperience, updateExperience } from "../../api/experience";
import type { Experience } from "../../api/experience/types";
import { isApiError } from "../../api/types";
import SkillsDropdown from "../skill/SkillsDropdown";

type UpdateSkillsFormProps = {
    experience: Experience;
    closeModal: () => void;
    onUpdate: (experience: Experience) => void;
};

function sameSkillsShape(first: string[], second: string[]) {
    if (first.length !== second.length) return false;

    const secondIds = new Set(second);

    return first.every(function (id) {
        return secondIds.has(id);
    });
}

function UpdateSkillsForm({
    experience,
    closeModal,
    onUpdate,
}: UpdateSkillsFormProps) {
    const { message } = App.useApp();
    const [submitting, setSubmitting] = useState(false);

    const currentSkillIds = experience.skills.map(function ({ skill }) {
        return skill.id;
    });

    const [selectedSkillIds, setSelectedSkillIds] =
        useState<string[]>(currentSkillIds);

    async function handleSubmit() {
        // The endpoint replaces all skill relations, so an unchanged shape needs no request
        if (sameSkillsShape(selectedSkillIds, currentSkillIds)) {
            closeModal();

            return;
        }

        setSubmitting(true);

        try {
            // Always send the entire new shape — the backend deletes the old
            // relation records and creates brand new ones from this list
            const res = await updateExperience(experience.id, {
                skillId: selectedSkillIds,
            });

            if (isApiError(res)) {
                console.error("Failed to update experience skills:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );

                return;
            }

            // The PATCH response does not include the full skill objects,
            // so refetch the experience to render the new skills correctly
            const experienceRes = await getExperience(experience.id);

            if (isApiError(experienceRes)) {
                console.error(
                    "Failed to refetch experience after skills update:",
                    experienceRes,
                );

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );

                return;
            }

            message.success(res.message);

            onUpdate(experienceRes.data);
            closeModal();
        } catch (error) {
            console.error(
                "Unexpected error while updating experience skills:",
                error,
            );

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
            <div>
                <p className="text-primary font-medium mb-2">Skills</p>

                <SkillsDropdown
                    multipleChoice
                    showApply
                    selectedSkillIds={selectedSkillIds}
                    disabled={submitting}
                    itemsMaxHeight="9rem"
                    onConfirm={setSelectedSkillIds}
                />

                <div className="flex justify-end gap-2 mt-6">
                    <Button onClick={closeModal} disabled={submitting}>
                        Cancel
                    </Button>

                    <Button
                        type="primary"
                        loading={submitting}
                        className="bg-primary! hover:bg-primary-lighter!"
                        onClick={handleSubmit}
                    >
                        Update
                    </Button>
                </div>
            </div>
        </ConfigProvider>
    );
}

export default UpdateSkillsForm;
