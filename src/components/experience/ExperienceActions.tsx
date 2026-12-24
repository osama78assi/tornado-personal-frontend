import { useState } from "react";
import { App, Button, ConfigProvider, Dropdown, Modal } from "antd";
import {
    LuEllipsisVertical,
    LuFileBadge,
    LuFilePenLine,
    LuFileText,
    LuFileX,
    LuListTodo,
    LuPencil,
    LuShapes,
    LuTrash2,
} from "react-icons/lu";
import type { MenuProps } from "antd";

import {
    deleteCondCertificate,
    deleteExpCertificate,
    deleteExperience,
} from "../../api/experience";
import type { Experience, UpdatedExperience } from "../../api/experience/types";
import { isApiError } from "../../api/types";
import CondCertificateForm from "./CondCertificateForm";
import ExpCertificateForm from "./ExpCertificateForm";
import UpdateAttriForm from "./UpdateAttriForm";
import UpdateContentForm from "./UpdateContentForm";
import UpdateSkillsForm from "./UpdateSkillsForm";
import HighlightItems from "./HighlightItems";

type ExperienceActionsProps = {
    experience: Experience;
    onDelete: (id: string) => void;
    onUpdate: (experience: Experience) => void;
};

function ExperienceActions({
    experience,
    onDelete,
    onUpdate,
}: ExperienceActionsProps) {
    const { message, modal } = App.useApp();
    const [attriModalOpen, setAttriModalOpen] = useState(false);
    const [contentModalOpen, setContentModalOpen] = useState(false);
    const [highlightsModalOpen, setHighlightsModalOpen] = useState(false);
    const [skillsModalOpen, setSkillsModalOpen] = useState(false);
    const [expCertModalOpen, setExpCertModalOpen] = useState(false);
    const [condCertModalOpen, setCondCertModalOpen] = useState(false);

    function handleAttriUpdate(updated: UpdatedExperience) {
        onUpdate({ ...experience, ...updated });
    }

    function handleContentUpdate(updated: UpdatedExperience) {
        onUpdate({ ...experience, ...updated });
    }

    async function confirmDeleteExpCert() {
        try {
            const res = await deleteExpCertificate(experience.id);

            if (isApiError(res)) {
                console.error("Failed to delete experience certificate:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);

                onUpdate({
                    ...experience,
                    expCertificate: null,
                    expCertificateId: null,
                });
            }
        } catch (error) {
            console.error(
                "Unexpected error while deleting experience certificate:",
                error,
            );

            message.error("Something went wrong. Please try again.");
        }
    }

    function handleDeleteExpCert() {
        modal.confirm({
            title: "Delete experience certificate?",
            content: `Are you sure you want to delete the experience certificate for "${experience.companyName}"?`,
            okText: "Delete",
            cancelText: "Cancel",
            okButtonProps: { danger: true },
            onOk: confirmDeleteExpCert,
        });
    }

    async function confirmDeleteCondCert() {
        try {
            const res = await deleteCondCertificate(experience.id);

            if (isApiError(res)) {
                console.error("Failed to delete conduct certificate:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);

                onUpdate({
                    ...experience,
                    condCertificate: null,
                    condCertificateId: null,
                });
            }
        } catch (error) {
            console.error(
                "Unexpected error while deleting conduct certificate:",
                error,
            );

            message.error("Something went wrong. Please try again.");
        }
    }

    function handleDeleteCondCert() {
        modal.confirm({
            title: "Delete conduct certificate?",
            content: `Are you sure you want to delete the conduct certificate for "${experience.companyName}"?`,
            okText: "Delete",
            cancelText: "Cancel",
            okButtonProps: { danger: true },
            onOk: confirmDeleteCondCert,
        });
    }

    async function confirmDelete() {
        try {
            const res = await deleteExperience(experience.id);

            if (isApiError(res)) {
                console.error("Failed to delete experience:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);

                onDelete(experience.id);
            }
        } catch (error) {
            console.error("Unexpected error while deleting experience:", error);

            message.error("Something went wrong. Please try again.");
        }
    }

    function handleDelete() {
        modal.confirm({
            title: "Delete experience?",
            content: `Are you sure you want to delete the experience at "${experience.companyName}"? This cannot be undone.`,
            okText: "Delete",
            cancelText: "Cancel",
            okButtonProps: { danger: true },
            onOk: confirmDelete,
        });
    }

    const items: MenuProps["items"] = [
        {
            label: "Update attributes",
            key: "update-attri",
            icon: <LuPencil />,
            onClick: function () {
                setAttriModalOpen(true);
            },
            className:
                "border-b! border-highlight! hover:text-primary! rounded-none! p-2!",
        },
        {
            label: "Update content",
            key: "update-content",
            icon: <LuFilePenLine />,
            onClick: function () {
                setContentModalOpen(true);
            },
            className:
                "border-b! border-highlight! hover:text-primary! rounded-none! p-2!",
        },
        {
            label: "Update highlights",
            key: "update-highlights",
            icon: <LuListTodo />,
            onClick: function () {
                setHighlightsModalOpen(true);
            },
            className:
                "border-b! border-highlight! hover:text-primary! rounded-none! p-2!",
        },
        {
            label: "Update skills",
            key: "update-skills",
            icon: <LuShapes />,
            onClick: function () {
                setSkillsModalOpen(true);
            },
            className:
                "border-b! border-highlight! hover:text-primary! rounded-none! p-2!",
        },
        {
            label: "Update exp. certificate",
            key: "update-exp-cert",
            icon: <LuFileBadge />,
            onClick: function () {
                setExpCertModalOpen(true);
            },
            className:
                "border-b! border-highlight! hover:text-primary! rounded-none! p-2!",
        },
        ...(experience.expCertificate
            ? [
                  {
                      label: "Delete exp. certificate",
                      key: "delete-exp-cert",
                      icon: <LuFileX />,
                      danger: true,
                      onClick: handleDeleteExpCert,
                      className:
                          "border-b! border-highlight! hover:bg-[#ff4d4f]! hover:text-white! rounded-none! p-2!",
                  },
              ]
            : []),
        {
            label: "Update cond. certificate",
            key: "update-cond-cert",
            icon: <LuFileText />,
            onClick: function () {
                setCondCertModalOpen(true);
            },
            className:
                "border-b! border-highlight! hover:text-primary! rounded-none! p-2!",
        },
        ...(experience.condCertificate
            ? [
                  {
                      label: "Delete cond. certificate",
                      key: "delete-cond-cert",
                      icon: <LuFileX />,
                      danger: true,
                      onClick: handleDeleteCondCert,
                      className:
                          "border-b! border-highlight! hover:bg-[#ff4d4f]! hover:text-white! rounded-none! p-2!",
                  },
              ]
            : []),
        {
            label: "Delete",
            key: "delete-experience",
            icon: <LuTrash2 />,
            danger: true,
            onClick: handleDelete,
            className:
                "hover:bg-[#ff4d4f]! hover:text-white! rounded-none! p-2!",
        },
    ];

    return (
        <>
            <div className="absolute right-2 top-2 z-10">
                <Dropdown
                    menu={{ items }}
                    placement="bottomRight"
                    trigger={["click"]}
                    styles={{
                        root: { width: "fit-content", minWidth: "fit-content" },
                        menu: { width: "9rem", maxHeight: "12rem" },
                    }}
                >
                    <Button
                        type="text"
                        size="small"
                        icon={<LuEllipsisVertical />}
                        aria-label="Experience actions"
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
                    open={attriModalOpen}
                    title={
                        <span className="text-primary text-lg">
                            Update attributes
                        </span>
                    }
                    footer={null}
                    width={640}
                    destroyOnHidden
                    onCancel={function () {
                        setAttriModalOpen(false);
                    }}
                >
                    <UpdateAttriForm
                        experience={experience}
                        closeModal={function () {
                            setAttriModalOpen(false);
                        }}
                        onUpdate={handleAttriUpdate}
                    />
                </Modal>

                <Modal
                    open={contentModalOpen}
                    title={
                        <span className="text-primary text-lg">
                            Update content
                        </span>
                    }
                    footer={null}
                    width={800}
                    destroyOnHidden
                    onCancel={function () {
                        setContentModalOpen(false);
                    }}
                >
                    <UpdateContentForm
                        experience={experience}
                        closeModal={function () {
                            setContentModalOpen(false);
                        }}
                        onUpdate={handleContentUpdate}
                    />
                </Modal>

                <Modal
                    open={highlightsModalOpen}
                    title={
                        <span className="text-primary text-lg">
                            Update highlights
                        </span>
                    }
                    footer={null}
                    width={760}
                    destroyOnHidden
                    onCancel={function () {
                        setHighlightsModalOpen(false);
                    }}
                >
                    <HighlightItems experience={experience} editable />
                </Modal>

                <Modal
                    open={skillsModalOpen}
                    title={
                        <span className="text-primary text-lg">
                            Update skills
                        </span>
                    }
                    footer={null}
                    width={640}
                    destroyOnHidden
                    onCancel={function () {
                        setSkillsModalOpen(false);
                    }}
                >
                    <UpdateSkillsForm
                        experience={experience}
                        closeModal={function () {
                            setSkillsModalOpen(false);
                        }}
                        onUpdate={onUpdate}
                    />
                </Modal>

                <Modal
                    open={expCertModalOpen}
                    title={
                        <span className="text-primary text-lg">
                            Update experience certificate
                        </span>
                    }
                    footer={null}
                    width={640}
                    destroyOnHidden
                    onCancel={function () {
                        setExpCertModalOpen(false);
                    }}
                >
                    <ExpCertificateForm
                        experience={experience}
                        closeModal={function () {
                            setExpCertModalOpen(false);
                        }}
                        onUpdate={onUpdate}
                    />
                </Modal>

                <Modal
                    open={condCertModalOpen}
                    title={
                        <span className="text-primary text-lg">
                            Update conduct certificate
                        </span>
                    }
                    footer={null}
                    width={640}
                    destroyOnHidden
                    onCancel={function () {
                        setCondCertModalOpen(false);
                    }}
                >
                    <CondCertificateForm
                        experience={experience}
                        closeModal={function () {
                            setCondCertModalOpen(false);
                        }}
                        onUpdate={onUpdate}
                    />
                </Modal>
            </ConfigProvider>
        </>
    );
}

export default ExperienceActions;
