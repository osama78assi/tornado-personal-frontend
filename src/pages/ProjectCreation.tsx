import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    App,
    Button,
    Checkbox,
    ConfigProvider,
    DatePicker,
    Form,
    Input,
    Upload,
} from "antd";
import { LuRotateCcw, LuUpload } from "react-icons/lu";
import dayjs from "dayjs";

import {
    createProject,
    getCoverPicSignedUrl,
    getThumbnailSignedUrl,
    uploadImageFile,
} from "../api/project";
import {
    isSupportedCoverPicType,
    supportedCoverPicTypes,
} from "../api/project/types";
import { isApiError } from "../api/types";
import { useFileUploader } from "../hooks/useFileUploader";
import { useVideoUploader } from "../hooks/useVideoUploader";
import MarkdownEditor from "../components/util/MarkdownEditor";
import SkillsDropdown from "../components/skill/SkillsDropdown";
import ProjectCategoriesDropdown from "../components/project/category/ProjectCategoriesDropdown";

type CreateFormValues = {
    title: string;
    summary?: string;
    completionDate?: dayjs.Dayjs | null;
    isFeatured?: boolean;
};

function ProjectCreation() {
    const navigate = useNavigate();
    const { message } = App.useApp();
    const [form] = Form.useForm<CreateFormValues>();
    const [submitting, setSubmitting] = useState(false);
    const [content, setContent] = useState("");
    const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>(
        [],
    );
    const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([]);
    const [categoryError, setCategoryError] = useState<string | null>(null);
    const [thumbnailError, setThumbnailError] = useState<string | null>(null);

    const {
        file: coverPicFile,
        submittingFile: coverPicSubmitting,
        fileList: coverPicFileList,
        handleFileBeforeUpload: coverPicBeforeUpload,
        handleFileRemove: coverPicRemove,
        upload: uploadCoverPic,
    } = useFileUploader({
        getSignedUrl: getCoverPicSignedUrl as any,
        isSupportedFileType: isSupportedCoverPicType,
        supportedTypes: supportedCoverPicTypes,
        uploadFile: uploadImageFile as any,
        message,
    });

    const {
        videoFile,
        submittingVideo,
        videoFileList,
        needsRetry: videoNeedsRetry,
        handleVideoBeforeUpload,
        handleVideoRemove,
        upload: uploadVideo,
        retry: retryVideo,
    } = useVideoUploader({ message });

    const {
        file: thumbnailFile,
        submittingFile: thumbnailSubmitting,
        fileList: thumbnailFileList,
        handleFileBeforeUpload: thumbnailBeforeUpload,
        handleFileRemove: thumbnailRemove,
        upload: uploadThumbnail,
    } = useFileUploader({
        getSignedUrl: getThumbnailSignedUrl as any,
        isSupportedFileType: isSupportedCoverPicType,
        supportedTypes: supportedCoverPicTypes,
        uploadFile: uploadImageFile as any,
        message,
    });

    const isUploading =
        coverPicSubmitting || submittingVideo || thumbnailSubmitting;
    const isDisabled = submitting || isUploading;

    // Resume an interrupted video upload without re-uploading the parts that
    // already succeeded — a successful retry is cached, so resubmitting the form
    // afterwards picks up right where it stopped
    async function handleRetryVideo() {
        const hideMsg = message.loading(
            "Please don't leave the page while the video is uploading.",
            0,
        );

        const objectName = await retryVideo();

        hideMsg();

        if (objectName !== null) {
            message.success(
                "Video uploaded successfully. You can now create the project.",
            );
        }
    }

    function handleFinishFailed() {
        message.error("Invalid data. Check the form please");
    }

    async function handleSubmit(values: CreateFormValues) {
        // Validate categories before proceeding
        if (selectedCategoryIds.length === 0) {
            setCategoryError("At least one category is required");
            message.error("Invalid data. Check the form please");

            return;
        }

        setCategoryError(null);
        setThumbnailError(null);

        // The thumbnail is the video poster — it can't exist without a video
        if (thumbnailFile && !videoFile) {
            setThumbnailError(
                "A thumbnail requires a video. Select a video or remove the thumbnail",
            );
            message.error("Invalid data. Check the form please");

            return;
        }

        // Upload video first if selected (it's the longest operation)
        let videoObjectName: string | null | undefined = undefined;

        if (videoFile) {
            const hideMsg = message.loading(
                "Please don't leave the page while the video is uploading.",
                0,
            );

            videoObjectName = await uploadVideo();

            hideMsg();

            if (videoObjectName === null) return;
        }

        // Upload cover pic if selected
        let coverPicObjectName: string | null | undefined = undefined;

        if (coverPicFile) {
            coverPicObjectName = await uploadCoverPic();

            if (coverPicObjectName === null) return;
        }

        // Upload the video thumbnail if selected
        let thumbnailObjectName: string | null | undefined = undefined;

        if (thumbnailFile) {
            thumbnailObjectName = await uploadThumbnail();

            if (thumbnailObjectName === null) return;
        }

        setSubmitting(true);

        try {
            const payload: Parameters<typeof createProject>[0] = {
                title: values.title.trim(),
                content: content.trim(),
                categoryId: selectedCategoryIds,
            };

            if (values.summary?.trim()) {
                payload.summary = values.summary.trim();
            }

            if (values.completionDate) {
                payload.completionDate = values.completionDate.format("YYYY-MM-DD");
            }

            if (values.isFeatured) {
                payload.isFeatured = values.isFeatured;
            }

            if (selectedSkillIds.length > 0) {
                payload.skillId = selectedSkillIds;
            }

            if (coverPicObjectName) {
                payload.coverPicObjectName = coverPicObjectName;
            }

            if (thumbnailObjectName) {
                payload.thumbnailObjectName = thumbnailObjectName;
            }

            if (videoObjectName) {
                payload.videoObjectName = videoObjectName;
            }

            const res = await createProject(payload);

            if (isApiError(res)) {
                console.error("Failed to create project:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);

                navigate(`/portfolio/projects/${res.data.id}`);
            }
        } catch (error) {
            console.error("Unexpected error while creating project:", error);

            message.error("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="flex flex-col gap-6">
            <h1 className="text-3xl font-bold text-primary relative pb-3 after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-1 after:w-full after:rounded-full after:bg-primary">
                Create Project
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
                        Checkbox: {
                            colorPrimary: "var(--color-primary)",
                            colorPrimaryHover: "var(--color-primary)",
                        },
                        Radio: {
                            colorPrimary: "var(--color-primary)",
                            colorPrimaryHover: "var(--color-primary)",
                            colorPrimaryActive: "var(--color-primary)",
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
                                        Title
                                    </span>
                                }
                                name="title"
                                rules={[
                                    {
                                        required: true,
                                        message: "Title is required",
                                    },
                                    {
                                        max: 255,
                                        message:
                                            "Must be at most 255 characters",
                                    },
                                ]}
                            >
                                <Input
                                    placeholder="My portfolio website"
                                    className="rounded-lg"
                                />
                            </Form.Item>

                            <Form.Item
                                label={
                                    <span className="text-primary font-medium">
                                        Completion Date
                                    </span>
                                }
                                name="completionDate"
                            >
                                <DatePicker
                                    className="w-full rounded-lg"
                                    placeholder="Leave empty if still in development"
                                />
                            </Form.Item>
                        </div>

                        <Form.Item
                            label={
                                <span className="text-primary font-medium">
                                    Summary
                                </span>
                            }
                            name="summary"
                        >
                            <Input.TextArea
                                placeholder="A short summary of the project"
                                className="rounded-lg"
                                autoSize={{ minRows: 2, maxRows: 4 }}
                            />
                        </Form.Item>

                        <Form.Item name="isFeatured" valuePropName="checked">
                            <Checkbox disabled={isDisabled}>
                                <span className="text-primary">
                                    Featured project
                                </span>
                            </Checkbox>
                        </Form.Item>

                        {/* Categories */}
                        <div className="mt-2 mb-4">
                            <p className="text-primary font-medium mb-2">
                                Categories{" "}
                                <span className="text-red-500">*</span>
                            </p>

                            <ProjectCategoriesDropdown
                                multipleChoice
                                showReset
                                onReset={() => setSelectedCategoryIds([])}
                                selectedCategoryIds={selectedCategoryIds}
                                disabled={isDisabled}
                                onSelect={(ids) => {
                                    setSelectedCategoryIds(ids);
                                    if (ids.length > 0) setCategoryError(null);
                                }}
                            />

                            {categoryError ? (
                                <p className="mt-1 text-sm text-red-500">
                                    {categoryError}
                                </p>
                            ) : null}
                        </div>

                        {/* Skills */}
                        <div className="mt-2">
                            <p className="text-primary font-medium mb-2">
                                Skills
                            </p>

                            <SkillsDropdown
                                multipleChoice
                                showReset
                                selectedSkillIds={selectedSkillIds}
                                disabled={isDisabled}
                                onSelect={setSelectedSkillIds}
                                onReset={function () {
                                    setSelectedSkillIds([]);
                                }}
                            />
                        </div>
                    </div>

                    {/* Cover pic */}
                    <div className="rounded-xl border border-highlight bg-light-secondary p-6 shadow-lg mb-6">
                        <h2 className="text-xl font-semibold text-primary mb-4">
                            Cover Picture
                        </h2>

                        <p className="text-sm text-primary/60 mb-3">
                            Optional. Accepted formats:{" "}
                            {supportedCoverPicTypes().join(", ")}
                        </p>

                        <Upload
                            accept="image/jpeg,image/png,image/webp"
                            fileList={coverPicFileList}
                            maxCount={1}
                            beforeUpload={coverPicBeforeUpload}
                            onRemove={coverPicRemove}
                            showUploadList={{
                                showPreviewIcon: false,
                                showDownloadIcon: false,
                            }}
                            disabled={isDisabled}
                        >
                            <Button
                                icon={<LuUpload />}
                                disabled={isDisabled}
                                className="border-highlight! text-primary! hover:border-primary! hover:text-primary!"
                            >
                                Select image
                            </Button>
                        </Upload>
                    </div>

                    {/* Video */}
                    <div className="rounded-xl border border-highlight bg-light-secondary p-6 shadow-lg mb-6">
                        <h2 className="text-xl font-semibold text-primary mb-4">
                            Showcase Video
                        </h2>

                        <p className="text-sm text-primary/60 mb-3">
                            Optional. Accepted formats: MP4, WebM, QuickTime.
                            Large files are uploaded in parts automatically.
                        </p>

                        <Upload
                            accept="video/mp4,video/webm,video/quicktime"
                            fileList={videoFileList}
                            maxCount={1}
                            beforeUpload={function (file) {
                                // A selected video resolves a missing-video thumbnail error
                                setThumbnailError(null);

                                return handleVideoBeforeUpload(file);
                            }}
                            onRemove={handleVideoRemove}
                            showUploadList={{
                                showPreviewIcon: false,
                                showDownloadIcon: false,
                            }}
                            disabled={isDisabled}
                        >
                            <Button
                                icon={<LuUpload />}
                                disabled={isDisabled}
                                className="border-highlight! text-primary! hover:border-primary! hover:text-primary!"
                            >
                                Select video
                            </Button>
                        </Upload>

                        {/* The thumbnail is shown as the video poster before playback starts */}
                        <div className="mt-5">
                            <p className="text-primary font-medium mb-2">
                                Video Thumbnail
                            </p>

                            <Upload
                                accept="image/jpeg,image/png,image/webp"
                                fileList={thumbnailFileList}
                                maxCount={1}
                                beforeUpload={thumbnailBeforeUpload}
                                onRemove={function () {
                                    setThumbnailError(null);
                                    thumbnailRemove();
                                }}
                                showUploadList={{
                                    showPreviewIcon: false,
                                    showDownloadIcon: false,
                                }}
                                disabled={isDisabled}
                            >
                                <Button
                                    icon={<LuUpload />}
                                    disabled={isDisabled}
                                    className="border-highlight! text-primary! hover:border-primary! hover:text-primary!"
                                >
                                    Select thumbnail
                                </Button>
                            </Upload>

                            {thumbnailError ? (
                                <p className="mt-1 text-sm text-red-500">
                                    {thumbnailError}
                                </p>
                            ) : null}
                        </div>
                    </div>

                    {/* Content */}
                    <div className="rounded-xl border border-highlight bg-light-secondary p-6 shadow-lg mb-6">
                        <h2 className="text-xl font-semibold text-primary mb-4">
                            Project Overview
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
                                placeholder="Describe the project in detail using Markdown..."
                            />
                        </div>
                    </div>

                    {/* Submit */}
                    <div className="flex justify-end gap-3 pb-6">
                        <Button
                            onClick={function () {
                                navigate(-1);
                            }}
                            disabled={isDisabled }
                        >
                            Cancel
                        </Button>

                        {videoNeedsRetry ? (
                            <Button
                                icon={<LuRotateCcw />}
                                loading={submittingVideo}
                                disabled={isDisabled}
                                className="border-highlight! text-primary! hover:border-primary! hover:text-primary!"
                                onClick={handleRetryVideo}
                            >
                                Retry upload
                            </Button>
                        ) : null}

                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={isDisabled}
                            disabled={videoNeedsRetry || isDisabled}
                            className="bg-primary! hover:bg-primary-lighter!"
                        >
                            Create Project
                        </Button>
                    </div>
                </Form>
            </ConfigProvider>
        </div>
    );
}

export default ProjectCreation;
