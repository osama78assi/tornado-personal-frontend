import { useState } from "react";
import { App, Button, Input, Modal, ConfigProvider } from "antd";
import { LuPenLine } from "react-icons/lu";

import { createProjectCategory } from "../../../api/project";
import type { ProjectCategory } from "../../../api/project/types";
import { isApiError } from "../../../api/types";

type ProjectCategoryCreateButtonProps = {
    onCreated: (category: ProjectCategory) => void;
};

function ProjectCategoryCreateButton({
    onCreated,
}: ProjectCategoryCreateButtonProps) {
    const { message } = App.useApp();
    const [open, setOpen] = useState(false);
    const [titleInput, setTitleInput] = useState("");
    const [submitting, setSubmitting] = useState(false);

    function openModal() {
        setTitleInput("");
        setOpen(true);
    }

    function closeModal() {
        setOpen(false);
    }

    async function handleSubmit() {
        const trimmed = titleInput.trim();

        if (!trimmed) return;

        setSubmitting(true);

        try {
            const res = await createProjectCategory({ title: trimmed });

            if (isApiError(res)) {
                console.error("Failed to create project category:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);

                onCreated(res.data);

                closeModal();
            }
        } catch (error) {
            console.error(
                "Unexpected error while creating project category:",
                error,
            );

            message.error("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <>
            <Button
                type="primary"
                icon={<LuPenLine />}
                onClick={openModal}
                className="bg-primary! hover:bg-primary-lighter! border-none!"
            >
                Create
            </Button>

            <ConfigProvider
                modal={{
                    centered: true,
                    className: "overflow-auto! max-h-[90dvh]",
                }}
            >
                <Modal
                    open={open}
                    title={
                        <h1 className="text-primary text-lg">
                            Create category
                        </h1>
                    }
                    footer={null}
                    width={480}
                    destroyOnHidden
                    onCancel={closeModal}
                >
                    <div className="flex flex-col gap-4 pt-2">
                        <Input
                            placeholder="Category title"
                            value={titleInput}
                            disabled={submitting}
                            onChange={function (e) {
                                setTitleInput(e.target.value);
                            }}
                            onPressEnter={handleSubmit}
                        />

                        <div className="flex justify-end gap-2">
                            <Button disabled={submitting} onClick={closeModal}>
                                Cancel
                            </Button>

                            <Button
                                type="primary"
                                loading={submitting}
                                className="bg-primary! hover:bg-primary-lighter!"
                                onClick={handleSubmit}
                            >
                                Create
                            </Button>
                        </div>
                    </div>
                </Modal>
            </ConfigProvider>
        </>
    );
}

export default ProjectCategoryCreateButton;
