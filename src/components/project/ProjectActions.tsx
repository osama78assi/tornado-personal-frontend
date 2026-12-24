import { useState } from "react";
import { App, Button, ConfigProvider, Dropdown, Modal } from "antd";
import {
    LuEllipsisVertical,
    LuFilePenLine,
    LuImage,
    LuPencil,
    LuStar,
    LuTrash2,
    LuVideo,
} from "react-icons/lu";
import type { MenuProps } from "antd";

import {
    deleteCoverPic,
    deleteProject,
    deleteThumbnail,
    deleteVideo,
    updateProject,
} from "../../api/project";
import type { Project } from "../../api/project/types";
import { isApiError } from "../../api/types";
import UpdateProjectAttriForm from "./UpdateProjectAttriForm";
import UpdateProjectContentForm from "./UpdateProjectContentForm";
import UpdateProjectCoverPicForm from "./UpdateProjectCoverPicForm";
import UpdateProjectThumbnailForm from "./UpdateProjectThumbnailForm";
import UpdateProjectVideoForm from "./UpdateProjectVideoForm";

type ProjectActionsProps = {
    project: Project;
    onDelete: (id: string) => void;
    onUpdate: (project: Project) => void;
};

function ProjectActions({ project, onDelete, onUpdate }: ProjectActionsProps) {
    const { message, modal } = App.useApp();
    const [attriModalOpen, setAttriModalOpen] = useState(false);
    const [contentModalOpen, setContentModalOpen] = useState(false);
    const [coverPicModalOpen, setCoverPicModalOpen] = useState(false);
    const [thumbnailModalOpen, setThumbnailModalOpen] = useState(false);
    const [videoModalOpen, setVideoModalOpen] = useState(false);

    async function confirmFeatureToggle() {
        try {
            const res = await updateProject(project.id, {
                isFeatured: !project.isFeatured,
            });

            if (isApiError(res)) {
                console.error("Failed to toggle project featured state:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);

                onUpdate({ ...project, isFeatured: !project.isFeatured });
            }
        } catch (error) {
            console.error(
                "Unexpected error while toggling project featured state:",
                error,
            );

            message.error("Something went wrong. Please try again.");
        }
    }

    function handleFeatureToggle() {
        const action = project.isFeatured ? "unfeature" : "feature";
        const actionTitle = project.isFeatured ? "Unfeature" : "Feature";

        modal.confirm({
            title: `${actionTitle} project?`,
            content: `Are you sure you want to ${action} "${project.title}"?`,
            okText: actionTitle,
            cancelText: "Cancel",
            onOk: confirmFeatureToggle,
        });
    }

    async function confirmDeleteCoverPic() {
        try {
            const res = await deleteCoverPic(project.id);

            if (isApiError(res)) {
                console.error("Failed to delete cover pic:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);

                onUpdate({ ...project, coverPic: null, coverPicUrl: null });
            }
        } catch (error) {
            console.error("Unexpected error while deleting cover pic:", error);

            message.error("Something went wrong. Please try again.");
        }
    }

    function handleDeleteCoverPic() {
        modal.confirm({
            title: "Delete cover pic?",
            content: `Are you sure you want to delete the cover pic for "${project.title}"?`,
            okText: "Delete",
            cancelText: "Cancel",
            okButtonProps: { danger: true },
            onOk: confirmDeleteCoverPic,
        });
    }

    async function confirmDeleteThumbnail() {
        try {
            const res = await deleteThumbnail(project.id);

            if (isApiError(res)) {
                console.error("Failed to delete thumbnail:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);

                onUpdate({ ...project, thumbnail: null, thumbnailUrl: null });
            }
        } catch (error) {
            console.error("Unexpected error while deleting thumbnail:", error);

            message.error("Something went wrong. Please try again.");
        }
    }

    function handleDeleteThumbnail() {
        modal.confirm({
            title: "Delete thumbnail?",
            content: `Are you sure you want to delete the thumbnail for "${project.title}"?`,
            okText: "Delete",
            cancelText: "Cancel",
            okButtonProps: { danger: true },
            onOk: confirmDeleteThumbnail,
        });
    }

    async function confirmDeleteVideo() {
        try {
            const res = await deleteVideo(project.id);

            if (isApiError(res)) {
                console.error("Failed to delete video:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);

                onUpdate({ ...project, video: null, videoUrl: null });
            }
        } catch (error) {
            console.error("Unexpected error while deleting video:", error);

            message.error("Something went wrong. Please try again.");
        }
    }

    function handleDeleteVideo() {
        modal.confirm({
            title: "Delete video?",
            content: `Are you sure you want to delete the video for "${project.title}"?`,
            okText: "Delete",
            cancelText: "Cancel",
            okButtonProps: { danger: true },
            onOk: confirmDeleteVideo,
        });
    }

    async function confirmDelete() {
        try {
            const res = await deleteProject(project.id);

            if (isApiError(res)) {
                console.error("Failed to delete project:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);

                onDelete(project.id);
            }
        } catch (error) {
            console.error("Unexpected error while deleting project:", error);

            message.error("Something went wrong. Please try again.");
        }
    }

    function handleDelete() {
        modal.confirm({
            title: "Delete project?",
            content: `Are you sure you want to delete "${project.title}"? This cannot be undone.`,
            okText: "Delete",
            cancelText: "Cancel",
            okButtonProps: { danger: true },
            onOk: confirmDelete,
        });
    }

    const items: MenuProps["items"] = [
        {
            label: project.isFeatured ? "Unfeature" : "Feature",
            key: "toggle-feature-project",
            icon: project.isFeatured ? (
                <LuStar fill="currentColor" />
            ) : (
                <LuStar />
            ),
            onClick: handleFeatureToggle,
            className:
                "border-b! border-highlight! hover:text-primary! rounded-none! p-2!",
        },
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
            label: "Update cover pic",
            key: "update-cover-pic",
            icon: <LuImage />,
            onClick: function () {
                setCoverPicModalOpen(true);
            },
            className:
                "border-b! border-highlight! hover:text-primary! rounded-none! p-2!",
        },
        ...(project.coverPic
            ? [
                  {
                      label: "Delete cover pic",
                      key: "delete-cover-pic",
                      icon: <LuImage />,
                      danger: true,
                      onClick: handleDeleteCoverPic,
                      className:
                          "border-b! border-highlight! hover:bg-[#ff4d4f]! hover:text-white! rounded-none! p-2!",
                  },
              ]
            : []),
        // The thumbnail is the video poster — meaningless without a video
        ...(project.video
            ? [
                  {
                      label: "Update thumbnail",
                      key: "update-thumbnail",
                      icon: <LuImage />,
                      onClick: function () {
                          setThumbnailModalOpen(true);
                      },
                      className:
                          "border-b! border-highlight! hover:text-primary! rounded-none! p-2!",
                  },
              ]
            : []),
        ...(project.thumbnail
            ? [
                  {
                      label: "Delete thumbnail",
                      key: "delete-thumbnail",
                      icon: <LuImage />,
                      danger: true,
                      onClick: handleDeleteThumbnail,
                      className:
                          "border-b! border-highlight! hover:bg-[#ff4d4f]! hover:text-white! rounded-none! p-2!",
                  },
              ]
            : []),
        {
            label: "Update video",
            key: "update-video",
            icon: <LuVideo />,
            onClick: function () {
                setVideoModalOpen(true);
            },
            className:
                "border-b! border-highlight! hover:text-primary! rounded-none! p-2!",
        },
        ...(project.video
            ? [
                  {
                      label: "Delete video",
                      key: "delete-video",
                      icon: <LuVideo />,
                      danger: true,
                      onClick: handleDeleteVideo,
                      className:
                          "border-b! border-highlight! hover:bg-[#ff4d4f]! hover:text-white! rounded-none! p-2!",
                  },
              ]
            : []),
        {
            label: "Delete",
            key: "delete-project",
            icon: <LuTrash2 />,
            danger: true,
            onClick: handleDelete,
            className:
                "hover:bg-[#ff4d4f]! hover:text-white! rounded-none! p-2!",
        },
    ];

    return (
        <>
            <div className="absolute right-2 top-2 z-10 bg-light-secondary rounded-sm shadow-2xl border border-primary">
                <Dropdown
                    menu={{ items }}
                    placement="bottomRight"
                    trigger={["click"]}
                    getPopupContainer={(trigger) => trigger.parentElement!}
                    styles={{
                        root: { width: "fit-content", minWidth: "fit-content" },
                        menu: { width: "9rem", maxHeight: "12rem" },
                    }}
                >
                    <Button
                        type="text"
                        size="small"
                        icon={<LuEllipsisVertical />}
                        aria-label="Project actions"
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
                    <UpdateProjectAttriForm
                        project={project}
                        closeModal={function () {
                            setAttriModalOpen(false);
                        }}
                        onUpdate={onUpdate}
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
                    <UpdateProjectContentForm
                        project={project}
                        closeModal={function () {
                            setContentModalOpen(false);
                        }}
                        onUpdate={onUpdate}
                    />
                </Modal>

                <Modal
                    open={coverPicModalOpen}
                    title={
                        <span className="text-primary text-lg">
                            Update cover pic
                        </span>
                    }
                    footer={null}
                    width={560}
                    destroyOnHidden
                    onCancel={function () {
                        setCoverPicModalOpen(false);
                    }}
                >
                    <UpdateProjectCoverPicForm
                        project={project}
                        closeModal={function () {
                            setCoverPicModalOpen(false);
                        }}
                        onUpdate={onUpdate}
                    />
                </Modal>

                <Modal
                    open={thumbnailModalOpen}
                    title={
                        <span className="text-primary text-lg">
                            Update thumbnail
                        </span>
                    }
                    footer={null}
                    width={560}
                    destroyOnHidden
                    onCancel={function () {
                        setThumbnailModalOpen(false);
                    }}
                >
                    <UpdateProjectThumbnailForm
                        project={project}
                        closeModal={function () {
                            setThumbnailModalOpen(false);
                        }}
                        onUpdate={onUpdate}
                    />
                </Modal>

                <Modal
                    open={videoModalOpen}
                    title={
                        <span className="text-primary text-lg">
                            Update video
                        </span>
                    }
                    footer={null}
                    width={560}
                    destroyOnHidden
                    onCancel={function () {
                        setVideoModalOpen(false);
                    }}
                >
                    <UpdateProjectVideoForm
                        project={project}
                        closeModal={function () {
                            setVideoModalOpen(false);
                        }}
                        onUpdate={onUpdate}
                    />
                </Modal>
            </ConfigProvider>
        </>
    );
}

export default ProjectActions;
