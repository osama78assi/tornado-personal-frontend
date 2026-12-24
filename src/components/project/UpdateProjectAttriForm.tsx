import { useState } from "react";
import {
    App,
    Button,
    Checkbox,
    ConfigProvider,
    DatePicker,
    Form,
    Input,
} from "antd";
import dayjs from "dayjs";

import { getProject, updateProject } from "../../api/project";
import type { Project, UpdateProjectPayload } from "../../api/project/types";
import { isApiError } from "../../api/types";
import ProjectCategoriesDropdown from "./category/ProjectCategoriesDropdown";
import SkillsDropdown from "../skill/SkillsDropdown";

type UpdateProjectAttriFormProps = {
    project: Project;
    closeModal: () => void;
    onUpdate: (project: Project) => void;
};

type AttriFormValues = {
    title: string;
    summary?: string;
    completionDate?: dayjs.Dayjs | null;
    isFeatured: boolean;
};

function sameCategoryShape(first: string[], second: string[]) {
    if (first.length !== second.length) return false;

    const secondSet = new Set(second);

    return first.every(function (id) {
        return secondSet.has(id);
    });
}

function sameSkillShape(first: string[], second: string[]) {
    if (first.length !== second.length) return false;

    const secondSet = new Set(second);

    return first.every(function (id) {
        return secondSet.has(id);
    });
}

function UpdateProjectAttriForm({
    project,
    closeModal,
    onUpdate,
}: UpdateProjectAttriFormProps) {
    const { message } = App.useApp();
    const [form] = Form.useForm<AttriFormValues>();
    const [submitting, setSubmitting] = useState(false);

    const currentCategoryIds = project.categories.map(function ({ category }) {
        return category.id;
    });

    const currentSkillIds = project.skills.map(function ({ skill }) {
        return skill.id;
    });

    const [selectedCategoryIds, setSelectedCategoryIds] =
        useState<string[]>(currentCategoryIds);

    const [selectedSkillIds, setSelectedSkillIds] =
        useState<string[]>(currentSkillIds);

    async function handleSubmit(values: AttriFormValues) {
        const payload: UpdateProjectPayload = {};

        const title = values.title.trim();
        const summary = values.summary?.trim() || null;
        
        const completionDate = values.completionDate
            ? values.completionDate.format("YYYY-MM-DD")
            : null;
        const isFeatured = values.isFeatured;

        if (title !== project.title) payload.title = title;

        if (summary !== project.summary) payload.summary = summary;

        if (completionDate !== project.completionDate)
            payload.completionDate = completionDate;

        if (isFeatured !== project.isFeatured) payload.isFeatured = isFeatured;

        if (!sameCategoryShape(selectedCategoryIds, currentCategoryIds)) {
            payload.categoryId = selectedCategoryIds;
        }

        if (!sameSkillShape(selectedSkillIds, currentSkillIds)) {
            payload.skillId = selectedSkillIds;
        }

        if (Object.keys(payload).length === 0) {
            closeModal();

            return;
        }

        setSubmitting(true);

        try {
            const res = await updateProject(project.id, payload);

            if (isApiError(res)) {
                console.error("Failed to update project:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );

                return;
            }

            // Refetch because categories/skills need full objects, not just ids
            const projectRes = await getProject(project.id);

            if (isApiError(projectRes)) {
                console.error(
                    "Failed to refetch project after update:",
                    projectRes,
                );

                message.error(
                    typeof projectRes.message === "string"
                        ? projectRes.message
                        : "Something went wrong",
                );

                return;
            }

            message.success(res.message);

            onUpdate(projectRes.data);
            closeModal();
        } catch (error) {
            console.error("Unexpected error while updating project:", error);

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
                initialValues={{
                    title: project.title,
                    summary: project.summary ?? "",
                    completionDate: project.completionDate
                        ? dayjs(project.completionDate)
                        : null,
                    isFeatured: project.isFeatured,
                }}
                onFinish={handleSubmit}
                disabled={submitting}
            >
                <Form.Item
                    label={
                        <span className="text-primary font-medium">Title</span>
                    }
                    name="title"
                    rules={[
                        { required: true, message: "Title is required" },
                        {
                            max: 255,
                            message: "Title must be at most 255 characters",
                        },
                    ]}
                >
                    <Input placeholder="My project" className="rounded-lg" />
                </Form.Item>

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

                <Form.Item name="isFeatured" valuePropName="checked">
                    <Checkbox disabled={submitting}>
                        <span className="text-primary">Featured project</span>
                    </Checkbox>
                </Form.Item>

                <div className="mb-4">
                    <p className="text-primary font-medium mb-2">Categories</p>

                    <ProjectCategoriesDropdown
                        multipleChoice
                        showApply
                        selectedCategoryIds={selectedCategoryIds}
                        disabled={submitting}
                        onConfirm={setSelectedCategoryIds}
                    />
                </div>

                <div className="mb-6">
                    <p className="text-primary font-medium mb-2">Skills</p>

                    <SkillsDropdown
                        multipleChoice
                        showApply
                        selectedSkillIds={selectedSkillIds}
                        disabled={submitting}
                        itemsMaxHeight="9rem"
                        onConfirm={setSelectedSkillIds}
                    />
                </div>

                <div className="flex justify-end gap-2">
                    <Button onClick={closeModal} disabled={submitting}>
                        Cancel
                    </Button>

                    <Button
                        type="primary"
                        htmlType="submit"
                        loading={submitting}
                        className="bg-primary! hover:bg-primary-lighter!"
                    >
                        Update
                    </Button>
                </div>
            </Form>
        </ConfigProvider>
    );
}

export default UpdateProjectAttriForm;
