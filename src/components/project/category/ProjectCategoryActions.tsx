import { useState } from "react";
import { App, Button, ConfigProvider, Dropdown, Input, Modal } from "antd";
import { LuEllipsisVertical, LuPencil, LuTrash2 } from "react-icons/lu";

import {
    deleteProjectCategory,
    updateProjectCategory,
} from "../../../api/project";
import type {
    ProjectCategory,
    UpdatedProjectCategory,
} from "../../../api/project/types";
import { isApiError } from "../../../api/types";
import type { MenuProps } from "antd";

type ProjectCategoryActionsProps = {
    category: ProjectCategory;
    onUpdate: (category: UpdatedProjectCategory) => void;
    onDelete: (id: string) => void;
};

function ProjectCategoryActions({
    category,
    onUpdate,
    onDelete,
}: ProjectCategoryActionsProps) {
    const { message, modal } = App.useApp();
    const [updateModalOpen, setUpdateModalOpen] = useState(false);
    const [titleInput, setTitleInput] = useState(category.title);
    const [submitting, setSubmitting] = useState(false);

    function openUpdateModal() {
        setTitleInput(category.title);
        setUpdateModalOpen(true);
    }

    function closeUpdateModal() {
        setUpdateModalOpen(false);
    }

    async function handleUpdateSubmit() {
        const trimmed = titleInput.trim();

        if (!trimmed) return;

        if (trimmed === category.title) {
            closeUpdateModal();
            return;
        }

        setSubmitting(true);

        try {
            const res = await updateProjectCategory(category.id, {
                title: trimmed,
            });

            if (isApiError(res)) {
                console.error("Failed to update project category:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);

                onUpdate(res.data);

                closeUpdateModal();
            }
        } catch (error) {
            console.error(
                "Unexpected error while updating project category:",
                error,
            );

            message.error("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    async function confirmDelete() {
        try {
            const res = await deleteProjectCategory(category.id);

            if (isApiError(res)) {
                console.error("Failed to delete project category:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);

                onDelete(category.id);
            }
        } catch (error) {
            console.error(
                "Unexpected error while deleting project category:",
                error,
            );

            message.error("Something went wrong. Please try again.");
        }
    }

    function handleDelete() {
        modal.confirm({
            title: "Delete category?",
            content: `Are you sure you want to delete "${category.title}"?`,
            okText: "Delete",
            cancelText: "Cancel",
            okButtonProps: { danger: true },
            onOk: confirmDelete,
        });
    }

    const items: MenuProps["items"] = [
        {
            label: "Update",
            key: "update-category",
            icon: <LuPencil />,
            onClick: openUpdateModal,
            className:
                "border-b! border-highlight! hover:text-primary! rounded-none! p-2!",
        },
        {
            label: "Delete",
            key: "delete-category",
            icon: <LuTrash2 />,
            danger: true,
            onClick: handleDelete,
            className:
                "hover:bg-[#ff4d4f]! hover:text-white! rounded-none! p-2!",
        },
    ];

    return (
        <>
            <div className="absolute right-1 top-1 z-10">
                <Dropdown
                    menu={{ items }}
                    placement="bottomRight"
                    trigger={["click"]}
                    getPopupContainer={(trigger) => trigger.parentElement!}
                    styles={{
                        root: { width: "fit-content", minWidth: "fit-content" },
                    }}
                >
                    <Button
                        type="text"
                        size="small"
                        icon={<LuEllipsisVertical />}
                        aria-label="Category actions"
                        className="text-primary! hover:text-primary-lighter!"
                    />
                </Dropdown>
            </div>

            <ConfigProvider
                modal={{
                    centered: true,
                    className: "overflow-auto! max-h-[90dvh]",
                }}
            >
                <Modal
                    open={updateModalOpen}
                    title={
                        <h1 className="text-primary text-lg">
                            Update category
                        </h1>
                    }
                    footer={null}
                    width={480}
                    destroyOnHidden
                    onCancel={closeUpdateModal}
                >
                    <div className="flex flex-col gap-4 pt-2">
                        <Input
                            placeholder="Category title"
                            value={titleInput}
                            disabled={submitting}
                            onChange={function (e) {
                                setTitleInput(e.target.value);
                            }}
                            onPressEnter={handleUpdateSubmit}
                        />

                        <div className="flex justify-end gap-2">
                            <Button
                                disabled={submitting}
                                onClick={closeUpdateModal}
                            >
                                Cancel
                            </Button>

                            <Button
                                type="primary"
                                loading={submitting}
                                className="bg-primary! hover:bg-primary-lighter!"
                                onClick={handleUpdateSubmit}
                            >
                                Update
                            </Button>
                        </div>
                    </div>
                </Modal>
            </ConfigProvider>
        </>
    );
}

export default ProjectCategoryActions;
