import { useState } from "react";
import { App, Button } from "antd";

import { updateProject } from "../../api/project";
import type { Project } from "../../api/project/types";
import { isApiError } from "../../api/types";
import MarkdownEditor from "../util/MarkdownEditor";

type UpdateProjectContentFormProps = {
    project: Project;
    closeModal: () => void;
    onUpdate: (project: Project) => void;
};

function UpdateProjectContentForm({
    project,
    closeModal,
    onUpdate,
}: UpdateProjectContentFormProps) {
    const { message } = App.useApp();
    const [content, setContent] = useState(project.content ?? "");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit() {
        const trimmed = content.trim();

        if (trimmed === (project.content ?? "").trim()) {
            closeModal();

            return;
        }

        setSubmitting(true);

        try {
            const res = await updateProject(project.id, { content: trimmed });

            if (isApiError(res)) {
                console.error("Failed to update project content:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);

                onUpdate({ ...project, content: trimmed });
                closeModal();
            }
        } catch (error) {
            console.error("Unexpected error while updating project content:", error);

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
                placeholder="Write the project overview here..."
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

export default UpdateProjectContentForm;
