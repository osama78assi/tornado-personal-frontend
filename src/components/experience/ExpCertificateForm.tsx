import { useState } from "react";
import { App, Button, ConfigProvider, Form, Upload } from "antd";
import { LuUpload } from "react-icons/lu";

import {
    attachExpCertificate,
    getCertificateSignedUrl,
    uploadCertificateFile,
} from "../../api/experience";
import {
    isSupportedCertificateType,
    supportedCertificateTypes,
    type Experience,
} from "../../api/experience/types";
import { isApiError } from "../../api/types";
import { useFileUploader } from "../../hooks/useFileUploader";

type ExpCertificateFormProps = {
    experience: Experience;
    closeModal: () => void;
    onUpdate: (experience: Experience) => void;
};

function ExpCertificateForm({
    experience,
    closeModal,
    onUpdate,
}: ExpCertificateFormProps) {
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
        getSignedUrl: getCertificateSignedUrl,
        isSupportedFileType: isSupportedCertificateType,
        supportedTypes: supportedCertificateTypes,
        uploadFile: uploadCertificateFile,
        message,
    });

    async function handleSubmit() {
        const objectName = await upload();

        if (objectName === null) return;

        setSubmitting(true);

        try {
            const res = await attachExpCertificate(experience.id, objectName);

            if (isApiError(res)) {
                console.error("Failed to attach experience certificate:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);

                onUpdate(res.data);
                closeModal();
            }
        } catch (error) {
            console.error(
                "Unexpected error while attaching experience certificate:",
                error,
            );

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
            <Form
                layout="vertical"
                requiredMark={false}
                onFinish={handleSubmit}
                disabled={submitting || submittingFile}
            >
                <Form.Item
                    label={
                        <span className="text-primary font-medium">
                            Experience Certificate
                        </span>
                    }
                    validateStatus={fileError ? "error" : undefined}
                    help={fileError}
                >
                    <Upload
                        accept="application/pdf,image/jpeg,image/png,image/webp"
                        fileList={fileList}
                        maxCount={1}
                        disabled={submitting || submittingFile}
                        beforeUpload={handleFileBeforeUpload}
                        onRemove={handleFileRemove}
                        showUploadList={{
                            showPreviewIcon: false,
                            showDownloadIcon: false,
                        }}
                    >
                        <Button
                            icon={<LuUpload />}
                            disabled={submitting || submittingFile}
                            className="border-highlight! text-primary! hover:border-primary! hover:text-primary!"
                        >
                            Select certificate
                        </Button>
                    </Upload>
                </Form.Item>

                <div className="flex justify-end gap-2">
                    <Button
                        disabled={submitting || submittingFile}
                        onClick={closeModal}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="primary"
                        htmlType="submit"
                        loading={submittingFile}
                        className="bg-primary! hover:bg-primary-lighter!"
                    >
                        Update certificate
                    </Button>
                </div>
            </Form>
        </ConfigProvider>
    );
}

export default ExpCertificateForm;
