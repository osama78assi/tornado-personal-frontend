import { useState } from "react";
import { Button, ConfigProvider, Form, Upload } from "antd";
import { LuUpload } from "react-icons/lu";

import {
    attachEducationCertificate,
    getCertificateUploadUrl,
    uploadCertificateFile,
} from "../../../api/education";
import {
    isSupportedCertificateType,
    supportedCertificateTypes,
    type Education,
    type UpdatedEducation,
} from "../../../api/education/types";
import { isApiError } from "../../../api/types";
import { useFileUploader } from "../../../hooks/useFileUploader";
import useApp from "antd/es/app/useApp";

type EducationCertificateFormProps = {
    education: Education;
    closeModal: () => void;
    onUpdate: (education: UpdatedEducation) => void;
};

function EducationCertificateForm({
    education,
    closeModal,
    onUpdate,
}: EducationCertificateFormProps) {
    const { message } = useApp();
    const [submitting, setSubmitting] = useState(false);
    const {
        fileError,
        submittingFile,
        fileList,
        upload,
        handleFileRemove,
        handleFileBeforeUpload,
    } = useFileUploader({
        getSignedUrl: getCertificateUploadUrl,
        isSupportedFileType: isSupportedCertificateType,
        message,
        supportedTypes: supportedCertificateTypes,
        uploadFile: uploadCertificateFile,
    });

    async function handleUpdateCertificate() {
        const certificateObjectName = await upload();

        if (certificateObjectName === null) {
            return null;
        }

        setSubmitting(true);
        try {
            const res = await attachEducationCertificate(
                education.id,
                certificateObjectName,
            );

            if (isApiError(res)) {
                console.error("Failed to attach education certificate:", res);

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
                "Unexpected error while attaching education certificate:",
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
                onFinish={handleUpdateCertificate}
                disabled={submitting || submittingFile}
            >
                <Form.Item
                    label={
                        <span className="text-primary font-medium">
                            Certificate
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

export default EducationCertificateForm;
