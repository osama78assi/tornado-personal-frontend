import { useState } from "react";
import { App, Button, ConfigProvider, Dropdown, Modal } from "antd";
import {
    LuEllipsisVertical,
    LuFileBadge,
    LuFileX,
    LuPencil,
    LuTrash2,
} from "react-icons/lu";

import {
    deleteEducation,
    deleteEducationCertificate,
} from "../../../api/education";
import type { Education, UpdatedEducation } from "../../../api/education/types";
import { isApiError } from "../../../api/types";
import Authenticated from "../../auth/Authenticated";
import EducationCertificateForm from "./EducationCertificateForm";
import EducationForm from "./EducationForm";
import type { MenuProps } from "antd";

type EducationActionsProps = {
    education: Education;
    loading: boolean;
    onUpdate: (education: UpdatedEducation) => void;
    refreshEducations: () => void;
};

function EducationActions({
    education,
    loading,
    onUpdate,
    refreshEducations,
}: EducationActionsProps) {
    const { message, modal } = App.useApp();
    const [updateModalOpen, setUpdateModalOpen] = useState(false);
    const [certificateModalOpen, setCertificateModalOpen] = useState(false);

    function openUpdateModal() {
        setUpdateModalOpen(true);
    }

    function closeUpdateModal() {
        setUpdateModalOpen(false);
    }

    function openCertificateModal() {
        setCertificateModalOpen(true);
    }

    function closeCertificateModal() {
        setCertificateModalOpen(false);
    }

    async function confirmDeleteCertificate() {
        try {
            const res = await deleteEducationCertificate(education.id);

            if (isApiError(res)) {
                console.error("Failed to delete education certificate:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);
                refreshEducations();
            }
        } catch (error) {
            console.error(
                "Unexpected error while deleting education certificate:",
                error,
            );

            message.error("Something went wrong. Please try again.");
        }
    }

    function handleDeleteCertificate() {
        modal.confirm({
            title: "Delete certificate?",
            content: `Are you sure you want to delete the certificate for "${education.title}"?`,
            okText: "Delete",
            cancelText: "Cancel",
            okButtonProps: { danger: true },
            onOk: confirmDeleteCertificate,
        });
    }

    async function confirmDelete() {
        try {
            const res = await deleteEducation(education.id);

            if (isApiError(res)) {
                console.error("Failed to delete education:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);
                refreshEducations();
            }
        } catch (error) {
            console.error("Unexpected error while deleting education:", error);

            message.error("Something went wrong. Please try again.");
        }
    }

    function handleDelete() {
        modal.confirm({
            title: "Delete education?",
            content: `Are you sure you want to delete "${education.title}"?`,
            okText: "Delete",
            cancelText: "Cancel",
            okButtonProps: { danger: true },
            onOk: confirmDelete,
        });
    }

    const items: MenuProps["items"] = [
        {
            label: "Update",
            key: "update-education",
            icon: <LuPencil />,
            disabled: loading,
            onClick: openUpdateModal,
            className:
                "border-b! border-highlight! hover:text-primary! rounded-none! p-2!",
        },
        {
            label: "Update certificate",
            key: "update-education-certificate",
            icon: <LuFileBadge />,
            disabled: loading,
            onClick: openCertificateModal,
            className:
                "border-b! border-highlight! hover:text-primary! rounded-none! p-2!",
        },
        {
            label: "Delete certificate",
            key: "delete-education-certificate",
            icon: <LuFileX />,
            danger: true,
            disabled: loading || !education.certificate,
            onClick: handleDeleteCertificate,
            className:
                "border-b! border-highlight! hover:bg-[#ff4d4f]! hover:text-white! rounded-none! p-2!",
        },
        {
            label: "Delete",
            key: "delete-education",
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
                        aria-label="Education actions"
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
                            <span className="text-primary">
                                Update education
                            </span>
                        }
                        footer={null}
                        width={640}
                        destroyOnHidden
                        onCancel={closeUpdateModal}
                    >
                        <EducationForm
                            defaultValues={education}
                            closeModal={closeUpdateModal}
                            onUpdate={onUpdate}
                        />
                    </Modal>

                    <Modal
                        open={certificateModalOpen}
                        title={
                            <span className="text-primary">
                                Update certificate
                            </span>
                        }
                        footer={null}
                        width={640}
                        destroyOnHidden
                        onCancel={closeCertificateModal}
                    >
                        <EducationCertificateForm
                            education={education}
                            closeModal={closeCertificateModal}
                            onUpdate={onUpdate}
                        />
                    </Modal>
                </ConfigProvider>
            </div>
        </Authenticated>
    );
}

export default EducationActions;
