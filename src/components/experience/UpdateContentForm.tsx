import { useState } from "react";
import { App, Button } from "antd";

import { updateExperience } from "../../api/experience";
import type { Experience, UpdatedExperience } from "../../api/experience/types";
import { isApiError } from "../../api/types";
import MarkdownEditor from "../util/MarkdownEditor";

type UpdateContentFormProps = {
    experience: Experience;
    closeModal: () => void;
    onUpdate: (updated: UpdatedExperience) => void;
};

function UpdateContentForm({
    experience,
    closeModal,
    onUpdate,
}: UpdateContentFormProps) {
    const { message } = App.useApp();
    const [content, setContent] = useState(experience.content ?? "");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit() {
        const trimmed = content.trim();

        // If unchanged do nothing
        if (trimmed === (experience.content ?? "").trim()) {
            closeModal();

            return;
        }

        setSubmitting(true);

        try {
            const res = await updateExperience(experience.id, {
                content: trimmed || null,
            });

            if (isApiError(res)) {
                console.error("Failed to update experience content:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);

                onUpdate(res.data);
                closeModal();
            }
        } catch (error) {
            console.error(
                "Unexpected error while updating experience content:",
                error,
            );

            message.error("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="flex flex-col gap-4">
            <MarkdownEditor
                value={content}
                onChange={setContent}
                defaultMode="both"
                classes={{
                    editor: "min-h-64",
                    preview: "min-h-64",
                }}
                placeholder="Write the experience overview here..."
            />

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
                    Save
                </Button>
            </div>
        </div>
    );
}

export default UpdateContentForm;
