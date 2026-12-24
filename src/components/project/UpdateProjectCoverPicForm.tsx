import { useState } from "react";
import { App, Button, ConfigProvider, Upload } from "antd";
import { LuUpload } from "react-icons/lu";

import {
    attachCoverPic,
    getCoverPicSignedUrl,
    uploadImageFile,
} from "../../api/project";
import {
    isSupportedCoverPicType,
    supportedCoverPicTypes,
    type Project,
} from "../../api/project/types";
import { isApiError } from "../../api/types";
import { useFileUploader } from "../../hooks/useFileUploader";

type UpdateProjectCoverPicFormProps = {
    project: Project;
    closeModal: () => void;
    onUpdate: (project: Project) => void;
};

function UpdateProjectCoverPicForm({
    project,
    closeModal,
    onUpdate,
}: UpdateProjectCoverPicFormProps) {
    const { message } = App.useApp();
    const [submitting, setSubmitting] = useState(false);
    const {
        fileError,
        submittingFile,
        fileList,
        upload,
        handleFileRemove,
        handleFileBeforeUpload,
    } = useFileUploader({
        getSignedUrl: getCoverPicSignedUrl as any,
        isSupportedFileType: isSupportedCoverPicType,
        supportedTypes: supportedCoverPicTypes,
        uploadFile: uploadImageFile as any,
        message,
    });

    const isDisabled = submitting || submittingFile;

    async function handleSubmit() {
        const objectName = await upload();

        if (objectName === null) return;

        setSubmitting(true);

        try {
            const res = await attachCoverPic(project.id, objectName);

            if (isApiError(res)) {
                console.error("Failed to attach cover pic:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);

                onUpdate({
                    ...project,
                    coverPic: res.data.coverPic,
                    coverPicUrl: res.data.coverPicUrl,
                });
                closeModal();
            }
        } catch (error) {
            console.error("Unexpected error while attaching cover pic:", error);

            message.error("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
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
                    <p className="text-primary font-medium mb-2">Cover Picture</p>

                    <Upload
                        accept="image/jpeg,image/png,image/webp"
                        fileList={fileList}
                        maxCount={1}
                        disabled={isDisabled}
                        beforeUpload={handleFileBeforeUpload}
                        onRemove={handleFileRemove}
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
                            Select image
                        </Button>
                    </Upload>

                    {fileError ? (
                        <p className="mt-1 text-sm text-red-500">{fileError}</p>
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
                        Update cover pic
                    </Button>
                </div>
            </div>
        </ConfigProvider>
    );
}

export default UpdateProjectCoverPicForm;
