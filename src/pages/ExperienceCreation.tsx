import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    App,
    Button,
    ConfigProvider,
    DatePicker,
    Form,
    Input,
    Upload,
} from "antd";
import { LuPlus, LuTrash2, LuUpload } from "react-icons/lu";
import dayjs from "dayjs";

import {
    createExperience,
    getCertificateSignedUrl,
    uploadCertificateFile,
} from "../api/experience";
import {
    isSupportedCertificateType,
    supportedCertificateTypes,
} from "../api/experience/types";
import { isApiError } from "../api/types";
import { useFileUploader } from "../hooks/useFileUploader";
import MarkdownEditor from "../components/util/MarkdownEditor";
import SkillsDropdown from "../components/skill/SkillsDropdown";

type CreateFormValues = {
    companyName: string;
    designation: string;
    location: string;
    startDate: dayjs.Dayjs;
    endDate?: dayjs.Dayjs | null;
};

function ExperienceCreation() {
    const navigate = useNavigate();
    const { message } = App.useApp();
    const [form] = Form.useForm<CreateFormValues>();

    // Global submission state; kept separate from file-upload state below
    const [submitting, setSubmitting] = useState(false);

    // Markdown content for the experience overview section
    const [content, setContent] = useState("");

    // Each entry is the raw Markdown string for one highlight bullet
    const [highlights, setHighlights] = useState<string[]>([]);

    // IDs of skills the user has selected via the dropdown
    const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([]);

    // Separate uploader instances for each certificate type — they share the same
    // signed-URL endpoint but are uploaded independently and tracked independently
    const {
        file: condCertFile,
        submittingFile: condCertSubmitting,
        fileList: condCertFileList,
        handleFileBeforeUpload: condCertBeforeUpload,
        handleFileRemove: condCertRemove,
        upload: uploadCondCert,
    } = useFileUploader({
        getSignedUrl: getCertificateSignedUrl,
        isSupportedFileType: isSupportedCertificateType,
        uploadFile: uploadCertificateFile,
        supportedTypes: supportedCertificateTypes,
        message,
    });

    const {
        file: expCertFile,
        submittingFile: expCertSubmitting,
        fileList: expCertFileList,
        handleFileBeforeUpload: expCertBeforeUpload,
        handleFileRemove: expCertRemove,
        upload: uploadExpCert,
    } = useFileUploader({
        getSignedUrl: getCertificateSignedUrl,
        isSupportedFileType: isSupportedCertificateType,
        uploadFile: uploadCertificateFile,
        supportedTypes: supportedCertificateTypes,
        message,
    });

    // Disable the entire form while either certificate is being uploaded or the API call is in flight
    const isUploading = condCertSubmitting || expCertSubmitting;
    const isDisabled = submitting || isUploading;

    // Append an empty highlight slot; the user fills it in with the MarkdownEditor
    function addHighlight() {
        setHighlights((prev) => [...prev, ""]);
    }

    // Update a single highlight by its position in the array
    function updateHighlight(index: number, value: string) {
        setHighlights((prev) => prev.map((h, i) => (i === index ? value : h)));
    }

    // Remove a highlight slot by index
    function removeHighlight(index: number) {
        setHighlights((prev) => prev.filter((_, i) => i !== index));
    }

    function handleSkillSelect(nextSkillIds: string[]) {
        setSelectedSkillIds(nextSkillIds);
    }

    function handleSkillReset() {
        setSelectedSkillIds([]);
    }

    function handleFinishFailed() {
        message.error("Invalid data. Check the form please");
    }

    async function handleSubmit(values: CreateFormValues) {
        // Step 1: upload each certificate only if the user actually selected a file.
        // Certificates are optional — skipping upload returns undefined (no cert).
        // If a file was selected but upload fails the uploader returns null — abort.
        const condObjectName = condCertFile
            ? await uploadCondCert()
            : undefined;
        if (condObjectName === null) return;

        const expObjectName = expCertFile ? await uploadExpCert() : undefined;
        if (expObjectName === null) return;

        setSubmitting(true);

        try {
            // Step 2: build the payload with only the required fields first,
            // then conditionally attach the optional ones to keep the request clean
            const payload: Parameters<typeof createExperience>[0] = {
                companyName: values.companyName.trim(),
                designation: values.designation.trim(),
                location: values.location.trim(),
                startDate: values.startDate.format("YYYY-MM-DD"),
            };

            // End date is optional — leaving it out marks this as a current role
            if (values.endDate) {
                payload.endDate = values.endDate.format("YYYY-MM-DD");
            }

            // Only attach content if the user actually wrote something
            if (content.trim()) {
                payload.content = content.trim();
            }

            // Attach certificate object names returned by the signed-URL upload flow
            if (condObjectName) {
                payload.condCertificateObjectName = condObjectName;
            }

            if (expObjectName) {
                payload.expCertificateObjectName = expObjectName;
            }

            // Attach selected skill IDs when at least one skill was chosen
            if (selectedSkillIds.length > 0) {
                payload.skillId = selectedSkillIds;
            }

            // Strip empty highlight slots before sending — the user may have added
            // a slot but left it blank
            const validHighlights = highlights
                .map((h) => h.trim())
                .filter(Boolean);

            if (validHighlights.length > 0) {
                payload.highlights = validHighlights;
            }

            // Step 3: create the experience record and navigate to its detail page on success
            const res = await createExperience(payload);

            if (isApiError(res)) {
                console.error("Failed to create experience:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);

                navigate(`/portfolio/experience/${res.data.id}`);
            }
        } catch (error) {
            console.error("Unexpected error while creating experience:", error);

            message.error("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="flex flex-col gap-6">
            <h1 className="text-3xl font-bold text-primary relative pb-3 after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-1 after:w-full after:rounded-full after:bg-primary">
                Create Experience
            </h1>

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
                        DatePicker: {
                            activeBorderColor: "var(--color-primary)",
                            hoverBorderColor: "var(--color-primary)",
                        },
                    },
                }}
            >
                <Form
                    form={form}
                    layout="vertical"
                    requiredMark={false}
                    onFinish={handleSubmit}
                    onFinishFailed={handleFinishFailed}
                    disabled={isDisabled}
                >
                    {/* Basic metadata */}
                    <div className="rounded-xl border border-highlight bg-light-secondary p-6 shadow-lg mb-6">
                        <h2 className="text-xl font-semibold text-primary mb-4">
                            Basic Information
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
                            <Form.Item
                                label={
                                    <span className="text-primary font-medium">
                                        Company Name
                                    </span>
                                }
                                name="companyName"
                                rules={[
                                    {
                                        required: true,
                                        message: "Company name is required",
                                    },
                                    {
                                        max: 255,
                                        message:
                                            "Must be at most 255 characters",
                                    },
                                ]}
                            >
                                <Input
                                    placeholder="Acme Corp"
                                    className="rounded-lg"
                                />
                            </Form.Item>

                            <Form.Item
                                label={
                                    <span className="text-primary font-medium">
                                        Designation
                                    </span>
                                }
                                name="designation"
                                rules={[
                                    {
                                        required: true,
                                        message: "Designation is required",
                                    },
                                    {
                                        max: 255,
                                        message:
                                            "Must be at most 255 characters",
                                    },
                                ]}
                            >
                                <Input
                                    placeholder="Software Engineer"
                                    className="rounded-lg"
                                />
                            </Form.Item>

                            <Form.Item
                                label={
                                    <span className="text-primary font-medium">
                                        Location
                                    </span>
                                }
                                name="location"
                                rules={[
                                    {
                                        required: true,
                                        message: "Location is required",
                                    },
                                    {
                                        max: 255,
                                        message:
                                            "Must be at most 255 characters",
                                    },
                                ]}
                            >
                                <Input
                                    placeholder="Dubai, UAE"
                                    className="rounded-lg"
                                />
                            </Form.Item>

                            <Form.Item
                                label={
                                    <span className="text-primary font-medium">
                                        Start Date
                                    </span>
                                }
                                name="startDate"
                                rules={[
                                    {
                                        required: true,
                                        message: "Start date is required",
                                    },
                                    {
                                        validator: function (_, value) {
                                            if (
                                                value &&
                                                value.isAfter(dayjs(), "day")
                                            ) {
                                                return Promise.reject(
                                                    new Error(
                                                        "Start date cannot be in the future",
                                                    ),
                                                );
                                            }

                                            return Promise.resolve();
                                        },
                                    },
                                ]}
                            >
                                <DatePicker className="w-full rounded-lg" />
                            </Form.Item>

                            <Form.Item
                                label={
                                    <span className="text-primary font-medium">
                                        End Date
                                    </span>
                                }
                                name="endDate"
                                dependencies={["startDate"]}
                                rules={[
                                    {
                                        validator: function (_, value) {
                                            if (
                                                value &&
                                                value.isAfter(dayjs(), "day")
                                            ) {
                                                return Promise.reject(
                                                    new Error(
                                                        "End date cannot be in the future",
                                                    ),
                                                );
                                            }

                                            return Promise.resolve();
                                        },
                                    },
                                    function () {
                                        return {
                                            validator: function (_, value) {
                                                const startDate =
                                                    form.getFieldValue(
                                                        "startDate",
                                                    );

                                                if (
                                                    value &&
                                                    startDate &&
                                                    !value.isAfter(startDate)
                                                ) {
                                                    return Promise.reject(
                                                        new Error(
                                                            "End date must be after the start date",
                                                        ),
                                                    );
                                                }

                                                return Promise.resolve();
                                            },
                                        };
                                    },
                                ]}
                            >
                                <DatePicker
                                    className="w-full rounded-lg"
                                    placeholder="Leave empty for current role"
                                />
                            </Form.Item>
                        </div>

                        {/* Skills */}
                        <div className="mt-2">
                            <p className="text-primary font-medium mb-2">
                                Skills
                            </p>

                            <ConfigProvider
                                theme={{
                                    components: {
                                        Button: {
                                            defaultHoverBorderColor:
                                                "var(--color-primary)",
                                            defaultHoverColor:
                                                "var(--color-primary)",
                                        },
                                        Checkbox: {
                                            colorPrimary:
                                                "var(--color-primary)",
                                            colorPrimaryHover:
                                                "var(--color-primary)",
                                        },
                                        Input: {
                                            activeBorderColor:
                                                "var(--color-primary)",
                                            hoverBorderColor:
                                                "var(--color-primary)",
                                        },
                                        Radio: {
                                            colorPrimary:
                                                "var(--color-primary)",
                                            colorPrimaryHover:
                                                "var(--color-primary)",
                                            colorPrimaryActive:
                                                "var(--color-primary)",
                                        },
                                    },
                                }}
                            >
                                <SkillsDropdown
                                    multipleChoice
                                    showReset
                                    selectedSkillIds={selectedSkillIds}
                                    disabled={isDisabled}
                                    onSelect={handleSkillSelect}
                                    onReset={handleSkillReset}
                                />
                            </ConfigProvider>
                        </div>
                    </div>

                    {/* Certificates */}
                    <div className="rounded-xl border border-highlight bg-light-secondary p-6 shadow-lg mb-6">
                        <h2 className="text-xl font-semibold text-primary mb-4">
                            Certificates
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <p className="text-primary font-medium mb-2">
                                    Experience Certificate
                                </p>

                                <Upload
                                    accept="application/pdf,image/jpeg,image/png,image/webp"
                                    fileList={expCertFileList}
                                    maxCount={1}
                                    beforeUpload={expCertBeforeUpload}
                                    onRemove={expCertRemove}
                                    showUploadList={{
                                        showPreviewIcon: false,
                                        showDownloadIcon: false,
                                    }}
                                    disabled={isDisabled}
                                >
                                    <Button
                                        icon={<LuUpload />}
                                        className="border-highlight! text-primary! hover:border-primary! hover:text-primary!"
                                        disabled={isDisabled}
                                    >
                                        Select certificate
                                    </Button>
                                </Upload>
                            </div>

                            <div>
                                <p className="text-primary font-medium mb-2">
                                    Conduct Certificate
                                </p>

                                <Upload
                                    accept="application/pdf,image/jpeg,image/png,image/webp"
                                    fileList={condCertFileList}
                                    maxCount={1}
                                    beforeUpload={condCertBeforeUpload}
                                    onRemove={condCertRemove}
                                    showUploadList={{
                                        showPreviewIcon: false,
                                        showDownloadIcon: false,
                                    }}
                                    disabled={isDisabled}
                                >
                                    <Button
                                        icon={<LuUpload />}
                                        className="border-highlight! text-primary! hover:border-primary! hover:text-primary!"
                                        disabled={isDisabled}
                                    >
                                        Select certificate
                                    </Button>
                                </Upload>
                            </div>
                        </div>
                    </div>

                    {/* Highlights */}
                    <div className="rounded-xl border border-highlight bg-light-secondary p-6 shadow-lg mb-6">
                        <h2 className="text-xl font-semibold text-primary mb-4">
                            Highlights
                        </h2>

                        <div className="flex flex-col gap-4">
                            {highlights.map(function (highlight, index) {
                                return (
                                    <div
                                        key={`highlight-creation-${index}`}
                                        className="relative rounded-lg border border-highlight p-3"
                                    >
                                        <Button
                                            type="text"
                                            size="medium"
                                            icon={<LuTrash2 />}
                                            danger
                                            className="absolute! right-1 top-1 z-10"
                                            onClick={function () {
                                                removeHighlight(index);
                                            }}
                                        />

                                        <MarkdownEditor
                                            value={highlight}
                                            onChange={function (val) {
                                                updateHighlight(index, val);
                                            }}
                                            defaultMode="both"
                                            classes={{
                                                editor: "min-h-24",
                                                preview: "min-h-24",
                                            }}
                                            placeholder={`Highlight ${index + 1}`}
                                        />
                                    </div>
                                );
                            })}

                            <Button
                                type="dashed"
                                icon={<LuPlus />}
                                className="w-fit border-highlight! text-primary! hover:border-primary! hover:text-primary!"
                                disabled={isDisabled}
                                onClick={addHighlight}
                            >
                                Add highlight
                            </Button>
                        </div>
                    </div>

                    {/* Content (Experience Overview) */}
                    <div className="rounded-xl border border-highlight bg-light-secondary p-6 shadow-lg mb-6">
                        <h2 className="text-xl font-semibold text-primary mb-4">
                            Experience Overview
                        </h2>

                        <div style={{ minHeight: "90dvh" }}>
                            <MarkdownEditor
                                value={content}
                                onChange={setContent}
                                defaultMode="both"
                                classes={{
                                    editor: "h-[calc(90dvh-80px)]",
                                    preview: "h-[calc(90dvh-80px)]",
                                }}
                                placeholder="Describe the experience in detail using Markdown..."
                            />
                        </div>
                    </div>

                    {/* Submit */}
                    <div className="flex justify-end gap-3 pb-6">
                        <Button
                            onClick={function () {
                                navigate(-1);
                            }}
                            disabled={isDisabled}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={isDisabled}
                            className="bg-primary! hover:bg-primary-lighter!"
                        >
                            Create Experience
                        </Button>
                    </div>
                </Form>
            </ConfigProvider>
        </div>
    );
}

export default ExperienceCreation;
