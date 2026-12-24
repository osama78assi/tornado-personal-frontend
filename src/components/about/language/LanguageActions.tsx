import { useState } from "react";
import { App, Button, ConfigProvider, Dropdown, Modal } from "antd";
import { LuEllipsisVertical, LuPencil, LuTrash2 } from "react-icons/lu";

import { deleteLanguage } from "../../../api/language";
import type { Language, UpdatedLanguage } from "../../../api/language/types";
import { isApiError } from "../../../api/types";
import Authenticated from "../../auth/Authenticated";
import LanguageForm from "./LanguageForm";
import type { MenuProps } from "antd";

type LanguageActionsProps = {
    language: Language;
    loading: boolean;
    onUpdate: (language: UpdatedLanguage) => void;
    refreshLanguages: () => void;
};

function LanguageActions({
    language,
    loading,
    onUpdate,
    refreshLanguages,
}: LanguageActionsProps) {
    const { message, modal } = App.useApp();
    const [updateModalOpen, setUpdateModalOpen] = useState(false);

    function openUpdateModal() {
        setUpdateModalOpen(true);
    }

    function closeUpdateModal() {
        setUpdateModalOpen(false);
    }

    async function confirmDelete() {
        try {
            const res = await deleteLanguage(language.id);

            if (isApiError(res)) {
                console.error("Failed to delete language:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);
                refreshLanguages();
            }
        } catch (error) {
            console.error("Unexpected error while deleting language:", error);

            message.error("Something went wrong. Please try again.");
        }
    }

    function handleDelete() {
        modal.confirm({
            title: "Delete language?",
            content: `Are you sure you want to delete "${language.language}"?`,
            okText: "Delete",
            cancelText: "Cancel",
            okButtonProps: { danger: true },
            onOk: confirmDelete,
        });
    }

    const items: MenuProps["items"] = [
        {
            label: "Update",
            key: "update-language",
            icon: <LuPencil />,
            disabled: loading,
            onClick: openUpdateModal,
            className:
                "border-b! border-highlight! hover:text-primary! rounded-none! p-2!",
        },
        {
            label: "Delete",
            key: "delete-language",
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
                >
                    <Button
                        type="text"
                        size="small"
                        icon={<LuEllipsisVertical />}
                        disabled={loading}
                        aria-label="Language actions"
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
                                Update language
                            </h1>
                        }
                        footer={null}
                        width={640}
                        destroyOnHidden
                        onCancel={closeUpdateModal}
                    >
                        <LanguageForm
                            defaultValues={language}
                            closeModal={closeUpdateModal}
                            onUpdate={onUpdate}
                        />
                    </Modal>
                </ConfigProvider>
            </div>
        </Authenticated>
    );
}

export default LanguageActions;
