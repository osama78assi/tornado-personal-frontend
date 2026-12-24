import { useState } from "react";
import { App, Button, ConfigProvider, Upload } from "antd";
import { LuRotateCcw, LuUpload } from "react-icons/lu";

import { attachVideo } from "../../api/project";
import { supportedVideoTypes, type Project } from "../../api/project/types";
import { isApiError } from "../../api/types";
import { useVideoUploader } from "../../hooks/useVideoUploader";

type UpdateProjectVideoFormProps = {
    project: Project;
    closeModal: () => void;
    onUpdate: (project: Project) => void;
};

function UpdateProjectVideoForm({
    project,
    closeModal,
    onUpdate,
}: UpdateProjectVideoFormProps) {
    const { message } = App.useApp();
    const [submitting, setSubmitting] = useState(false);
    const {
        videoError,
        submittingVideo,
        videoFileList,
        needsRetry,
        upload,
        retry,
        handleVideoRemove,
        handleVideoBeforeUpload,
    } = useVideoUploader({ message });

    const isDisabled = submitting || submittingVideo;

    async function attachVideoToProject(objectName: string) {
        setSubmitting(true);

        try {
            const res = await attachVideo(project.id, objectName);

            if (isApiError(res)) {
                console.error("Failed to attach video:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);

                onUpdate({
                    ...project,
                    video: res.data.video,
                    videoUrl: res.data.videoUrl,
                });
                closeModal();
            }
        } catch (error) {
            console.error("Unexpected error while attaching video:", error);

            message.error("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    async function uploadAndAttach(uploadFn: () => Promise<string | null>) {
        // Show a warning message while the potentially long upload is running
        const hideMsg = message.loading(
            "Please don't leave the page while the video is uploading.",
            0,
        );

        const objectName = await uploadFn();

        hideMsg();

        if (objectName === null) return;

        await attachVideoToProject(objectName);
    }

    async function handleSubmit() {
        await uploadAndAttach(upload);
    }

    async function handleRetry() {
        await uploadAndAttach(retry);
    }

    return (
        <ConfigProvider
            theme={{
                components: {
                    Button: {
                        defaultHoverBorderColor: "var(--color-primary)",
                        defaultHoverColor: "var(--color-primary)",
                    },
                },
            }}
        >
            <div className="flex flex-col gap-4">
                <div>
                    <p className="text-primary font-medium mb-2">Video</p>

                    <p className="text-sm text-primary/60 mb-3">
                        Accepted formats: {supportedVideoTypes().join(", ")}
                    </p>

                    <Upload
                        accept="video/mp4,video/webm,video/quicktime"
                        fileList={videoFileList}
                        maxCount={1}
                        disabled={isDisabled}
                        beforeUpload={handleVideoBeforeUpload}
                        onRemove={handleVideoRemove}
                        showUploadList={{
                            showPreviewIcon: false,
                            showDownloadIcon: false,
                        }}
                    >
                        <Button
                            icon={<LuUpload />}
                            disabled={isDisabled}
                            className="border-highlight! text-primary! hover:border-primary! hover:text-primary!"
                        >
                            Select video
                        </Button>
                    </Upload>

                    {needsRetry ? (
                        <Button
                            icon={<LuRotateCcw />}
                            loading={submittingVideo}
                            disabled={isDisabled}
                            className="ml-2 border-highlight! text-primary! hover:border-primary! hover:text-primary!"
                            onClick={handleRetry}
                        >
                            Retry upload
                        </Button>
                    ) : null}

                    {videoError ? (
                        <p className="mt-1 text-sm text-red-500">{videoError}</p>
                    ) : null}
                </div>

                <div className="flex justify-end gap-2">
                    <Button disabled={isDisabled} onClick={closeModal}>
                        Cancel
                    </Button>

                    <Button
                        type="primary"
                        loading={isDisabled}
                        className="bg-primary! hover:bg-primary-lighter!"
                        onClick={handleSubmit}
                    >
                        Update video
                    </Button>
                </div>
            </div>
        </ConfigProvider>
    );
}

export default UpdateProjectVideoForm;
