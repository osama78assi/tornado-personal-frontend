import { useState } from "react";
import { App, Button, ConfigProvider, Dropdown, Modal } from "antd";
import { LuEllipsisVertical, LuPencil, LuStar, LuTrash2 } from "react-icons/lu";

import { deleteSkill, updateSkill } from "../../api/skill";
import type { Skill, UpdatedSkill } from "../../api/skill/types";
import { isApiError } from "../../api/types";
import Authenticated from "../auth/Authenticated";
import SkillForm from "./SkillForm";
import { useSkillsContext } from "./SkillsContext";
import type { MenuProps } from "antd";

type SkillActionsProps = {
    skill: Omit<Skill, "categories"> | Skill;
    onUpdate: (skill: UpdatedSkill) => void;
};

function SkillActions({ skill, onUpdate }: SkillActionsProps) {
    const { message, modal } = App.useApp();
    const { loading, refreshSkills } = useSkillsContext();
    const [updateModalOpen, setUpdateModalOpen] = useState(false);

    function openUpdateModal() {
        setUpdateModalOpen(true);
    }

    function closeUpdateModal() {
        setUpdateModalOpen(false);
    }

    async function confirmFeatureToggle() {
        try {
            const res = await updateSkill(skill.id, {
                isFeatured: !skill.isFeatured,
            });

            if (isApiError(res)) {
                console.error("Failed to update skill featured state:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);
                onUpdate(res.data);
            }
        } catch (error) {
            console.error(
                "Unexpected error while updating skill featured state:",
                error,
            );

            message.error("Something went wrong. Please try again.");
        }
    }

    function handleFeatureToggle() {
        const action = skill.isFeatured ? "unfeature" : "feature";
        const actionTitle = skill.isFeatured ? "Unfeature" : "Feature";

        modal.confirm({
            title: `${actionTitle} skill?`,
            content: `Are you sure you want to ${action} "${skill.title}"?`,
            okText: actionTitle,
            cancelText: "Cancel",
            onOk: confirmFeatureToggle,
        });
    }

    async function confirmDelete() {
        try {
            const res = await deleteSkill(skill.id);

            if (isApiError(res)) {
                console.error("Failed to delete skill:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);
                refreshSkills();
            }
        } catch (error) {
            console.error("Unexpected error while deleting skill:", error);

            message.error("Something went wrong. Please try again.");
        }
    }

    function handleDelete() {
        modal.confirm({
            title: "Delete skill?",
            content: `Are you sure you want to delete "${skill.title}"?`,
            okText: "Delete",
            cancelText: "Cancel",
            okButtonProps: { danger: true },
            onOk: confirmDelete,
        });
    }

    const items: MenuProps["items"] = [
        {
            label: skill.isFeatured ? "Unfeature" : "Feature",
            key: "toggle-feature-skill",
            icon: skill.isFeatured ? (
                <LuStar fill="currentColor" />
            ) : (
                <LuStar />
            ),
            disabled: loading,
            onClick: handleFeatureToggle,
            className:
                "border-b! border-highlight! hover:text-primary! rounded-none! p-2!",
        },
        {
            label: "Update",
            key: "update-skill",
            icon: <LuPencil />,
            disabled: loading,
            onClick: openUpdateModal,
            className:
                "border-b! border-highlight! hover:text-primary! rounded-none! p-2!",
        },
        {
            label: "Delete",
            key: "delete-skill",
            icon: <LuTrash2 />,
            danger: true,
            disabled: loading,
            onClick: handleDelete,
            className:
                "hover:bg-[#ff4d4f]! hover:text-white! rounded-none! p-2!",
        },
    ];

    return (
        <Authenticated>
            <div className="absolute right-1 top-1 z-10 flex flex-col items-end gap-1">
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
                        disabled={loading}
                        aria-label="Skill actions"
                        className="text-primary! hover:text-primary-lighter!"
                    />
                </Dropdown>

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
                                Update skill
                            </h1>
                        }
                        footer={null}
                        width={640}
                        destroyOnHidden
                        onCancel={closeUpdateModal}
                    >
                        <SkillForm
                            defaultValues={skill as Skill}
                            closeModal={closeUpdateModal}
                            onUpdate={onUpdate}
                        />
                    </Modal>
                </ConfigProvider>
            </div>
        </Authenticated>
    );
}

export default SkillActions;
