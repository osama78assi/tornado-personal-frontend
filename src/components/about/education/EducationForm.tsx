import { useState } from "react";
import { App, Button, ConfigProvider, Form, Input, Upload } from "antd";
import { LuUpload } from "react-icons/lu";

import {
    createEducation,
    getCertificateUploadUrl,
    updateEducation,
    uploadCertificateFile,
} from "../../../api/education";
import {
    isSupportedCertificateType,
    supportedCertificateTypes,
    type Education,
    type EducationPayload,
    type UpdatedEducation,
    type UpdateEducationPayload,
} from "../../../api/education/types";
import { isApiError } from "../../../api/types";
import { useFileUploader } from "../../../hooks/useFileUploader";

type EducationFormProps = {
    defaultValues?: Education;
    closeModal: () => void;
    onCreate?: (education: Education) => void;
    onUpdate?: (education: UpdatedEducation) => void;
};

export type EducationFormValues = {
    title: string;
    provider?: string;
    duration?: string;
};

function normalizeOptionalValue(value?: string) {
    const trimmedValue = value?.trim() ?? "";

    return trimmedValue ? trimmedValue : null;
}

function EducationForm({
    defaultValues,
    closeModal,
    onCreate,
    onUpdate,
}: EducationFormProps) {
    const { message } = App.useApp();
    const {
        submittingFile,
        file,
        fileList,
        handleFileBeforeUpload,
        handleFileRemove,
        upload,
    } = useFileUploader({
        getSignedUrl: getCertificateUploadUrl,
        isSupportedFileType: isSupportedCertificateType,
        message,
        supportedTypes: supportedCertificateTypes,
        uploadFile: uploadCertificateFile,
    });
    const [submitting, setSubmitting] = useState(false);

    async function saveEducation(
        values: EducationFormValues,
        certificateObjectName?: string,
    ) {
        setSubmitting(true);

        const educationPayload: EducationPayload = {
            title: values.title.trim(),
            provider: normalizeOptionalValue(values.provider),
            duration: normalizeOptionalValue(values.duration),
        };

        if (certificateObjectName) {
            educationPayload.certificateObjectName = certificateObjectName;
        }

        try {
            // Update mode
            if (defaultValues) {
                // Only send fields that actually changed because the API requires at least one changed field
                const payload: UpdateEducationPayload = {};

                if (educationPayload.title !== defaultValues.title) {
                    payload.title = educationPayload.title;
                }

                if (educationPayload.provider !== defaultValues.provider) {
                    payload.provider = educationPayload.provider;
                }

                if (educationPayload.duration !== defaultValues.duration) {
                    payload.duration = educationPayload.duration;
                }

                if (Object.keys(payload).length === 0) {
                    closeModal();

                    return;
                }

                const res = await updateEducation(defaultValues.id, payload);

                if (isApiError(res)) {
                    console.error("Failed to update education:", res);

                    message.error(
                        typeof res.message === "string"
                            ? res.message
                            : "Something went wrong",
                    );
                } else {
                    message.success(res.message);

                    if (onUpdate) onUpdate(res.data);

                    closeModal();
                }
            } else {
                const res = await createEducation(educationPayload);

                if (isApiError(res)) {
                    console.error("Failed to create education:", res);

                    message.error(
                        typeof res.message === "string"
                            ? res.message
                            : "Something went wrong",
                    );
                } else {
                    message.success(res.message);

                    if (onCreate) onCreate(res.data);

                    closeModal();
                }
            }
        } catch (error) {
            console.error("Unexpected error while saving education:", error);

            message.error("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    async function handleSubmit(values: EducationFormValues) {
        // Certificate upload only exists while creating; certificate updates use the separate certificate form
        if (!defaultValues) {
            // Certificate is optional — skip upload entirely if the user did not select a file
            if (file) {
                const certificateObjectName = await upload();

                // Null means a file was selected but upload failed — abort
                if (certificateObjectName === null) return;

                await saveEducation(values, certificateObjectName);
            } else {
                await saveEducation(values);
            }

            return;
        }

        await saveEducation(values);
    }

    return (
        <ConfigProvider
            theme={{
                components: {
                    Button: {
                        defaultHoverBorderColor: "var(--color-primary)",
                        defaultHoverColor: "var(--color-primary)",
                    },
                    Input: {
                        activeBorderColor: "var(--color-primary)",
                        hoverBorderColor: "var(--color-primary)",
                    },
                },
            }}
        >
            <Form
                layout="vertical"
                requiredMark={false}
                initialValues={{
                    title: defaultValues?.title ?? "",
                    provider: defaultValues?.provider ?? "",
                    duration: defaultValues?.duration ?? "",
                }}
                onFinish={handleSubmit}
                disabled={submitting || submittingFile}
            >
                <Form.Item
                    label={
                        <span className="text-primary font-medium">Title</span>
                    }
                    name="title"
                    rules={[
                        { required: true, message: "Title is required" },
                        { whitespace: true, message: "Title is required" },
                        {
                            max: 255,
                            message: "Title must be at most 255 characters",
                        },
                    ]}
                >
                    <Input
                        placeholder="Computer Science"
                        className="rounded-lg"
                        disabled={submitting || submittingFile}
                    />
                </Form.Item>

                <Form.Item
                    label={
                        <span className="text-primary font-medium">
                            Provider
                        </span>
                    }
                    name="provider"
                    rules={[
                        {
                            max: 255,
                            message: "Provider must be at most 255 characters",
                        },
                    ]}
                >
                    <Input
                        placeholder="Example University"
                        className="rounded-lg"
                        disabled={submitting || submittingFile}
                    />
                </Form.Item>

                <Form.Item
                    label={
                        <span className="text-primary font-medium">
                            Duration
                        </span>
                    }
                    name="duration"
                    rules={[
                        {
                            max: 255,
                            message: "Duration must be at most 255 characters",
                        },
                    ]}
                >
                    <Input
                        placeholder="2020 - 2024"
                        className="rounded-lg"
                        disabled={submitting || submittingFile}
                    />
                </Form.Item>

                {/* Certificate creation is part of this form, while certificate replacement is handled from the actions menu */}
                {!defaultValues ? (
                    <Form.Item
                        label={
                            <span className="text-primary font-medium">
                                Certificate
                            </span>
                        }
                    >
                        <Upload
                            accept="application/pdf,image/jpeg,image/png,image/webp"
                            fileList={fileList}
                            maxCount={1}
                            beforeUpload={handleFileBeforeUpload}
                            onRemove={handleFileRemove}
                            showUploadList={{
                                showPreviewIcon: false,
                                showDownloadIcon: false,
                            }}
                            disabled={submitting || submittingFile}
                        >
                            <Button
                                icon={<LuUpload />}
                                className="border-highlight! text-primary! hover:border-primary! hover:text-primary!"
                            >
                                Select certificate
                            </Button>
                        </Upload>
                    </Form.Item>
                ) : null}

                <div className="flex justify-end gap-2">
                    <Button
                        onClick={closeModal}
                        disabled={submitting || submittingFile}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="primary"
                        htmlType="submit"
                        loading={submittingFile}
                        className="bg-primary! hover:bg-primary-lighter!"
                        disabled={submitting || submittingFile}
                    >
                        {defaultValues ? "Update" : "Create"}
                    </Button>
                </div>
            </Form>
        </ConfigProvider>
    );
}

export default EducationForm;
