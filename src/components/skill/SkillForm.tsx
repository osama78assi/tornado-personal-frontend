import { useState } from "react";
import { App, Button, Checkbox, ConfigProvider, Form, Input } from "antd";

import { createSkill, updateSkill } from "../../api/skill";
import type {
    Skill,
    SkillPayload,
    UpdatedSkill,
    UpdateSkillPayload,
} from "../../api/skill/types";
import { isApiError } from "../../api/types";
import IconPicker from "../util/IconPicker";
import SkillCategoriesDropdown from "./category/SkillCategoriesDropdown";

type SkillFormProps = {
    defaultValues?: Skill;
    closeModal: () => void;
    onCreate?: (skill: Skill) => void;
    onUpdate?: (skill: UpdatedSkill) => void;
};

type SkillFormValues = {
    title: string;
    isFeatured?: boolean;
};

function SkillForm({
    defaultValues,
    closeModal,
    onCreate,
    onUpdate,
}: SkillFormProps) {
    const { message } = App.useApp();
    const [submitting, setSubmitting] = useState(false);
    const [icon, setIcon] = useState(defaultValues?.icon ?? "code");

    // Initialise from the existing categories junction entries
    const [categoryIds, setCategoryIds] = useState<string[]>(
        defaultValues ? defaultValues.categories.map((c) => c.category.id) : [],
    );
    const [categoryError, setCategoryError] = useState<string | null>(null);

    function handleCategorySelect(nextCategoryIds: string[]) {
        setCategoryIds(nextCategoryIds);
        setCategoryError(null);
    }

    function handleCategoryReset() {
        setCategoryIds([]);
        setCategoryError(null);
    }

    async function handleSubmit(values: SkillFormValues) {
        if (categoryIds.length === 0) {
            setCategoryError("At least one category is required");

            return;
        }

        setSubmitting(true);

        const skillPayload: SkillPayload = {
            title: values.title.trim(),
            icon,
            categoryId: categoryIds,
            isFeatured: Boolean(values.isFeatured),
        };

        try {
            if (defaultValues) {
                const payload: UpdateSkillPayload = {};

                if (skillPayload.title !== defaultValues.title) {
                    payload.title = skillPayload.title;
                }

                if (skillPayload.icon !== defaultValues.icon) {
                    payload.icon = skillPayload.icon;
                }

                if (skillPayload.isFeatured !== defaultValues.isFeatured) {
                    payload.isFeatured = skillPayload.isFeatured;
                }

                // Compare current categories against the original ones
                const originalCategoryIds = defaultValues.categories
                    .map((c) => c.category.id)
                    .sort()
                    .join(",");

                const newCategoryIds = [...categoryIds].sort().join(",");

                if (originalCategoryIds !== newCategoryIds) {
                    payload.categoryId = categoryIds;
                }

                if (Object.keys(payload).length === 0) {
                    closeModal();

                    return;
                }

                const res = await updateSkill(defaultValues.id, payload);

                if (isApiError(res)) {
                    console.error("Failed to update skill:", res);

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
                const res = await createSkill(skillPayload);

                if (isApiError(res)) {
                    console.error("Failed to create skill:", res);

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
            console.error("Unexpected error while saving skill:", error);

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
                    Checkbox: {
                        colorPrimary: "var(--color-primary)",
                        colorPrimaryHover: "var(--color-primary)",
                    },
                    Input: {
                        activeBorderColor: "var(--color-primary)",
                        hoverBorderColor: "var(--color-primary)",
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
                layout="vertical"
                requiredMark={false}
                initialValues={{
                    title: defaultValues?.title ?? "",
                    isFeatured: defaultValues?.isFeatured ?? false,
                }}
                onFinish={handleSubmit}
            >
                <Form.Item
                    label={
                        <span className="text-primary font-medium">Title</span>
                    }
                    name="title"
                    rules={[
                        { required: true, message: "Title is required" },
                        { whitespace: true, message: "Title is required" },
                    ]}
                >
                    <Input
                        placeholder="TypeScript"
                        disabled={submitting}
                        className="rounded-lg"
                    />
                </Form.Item>

                <Form.Item
                    label={
                        <span className="text-primary font-medium">
                            Categories
                        </span>
                    }
                    validateStatus={categoryError ? "error" : undefined}
                    help={categoryError}
                >
                    <SkillCategoriesDropdown
                        multipleChoice
                        showReset
                        selectedCategoryIds={categoryIds}
                        disabled={submitting}
                        onSelect={handleCategorySelect}
                        onReset={handleCategoryReset}
                    />
                </Form.Item>

                <Form.Item
                    label={
                        <span className="text-primary font-medium">Icon</span>
                    }
                >
                    <IconPicker selectedIcon={icon} onPick={setIcon} />
                </Form.Item>

                <Form.Item name="isFeatured" valuePropName="checked">
                    <Checkbox disabled={submitting}>
                        <span className="text-primary">Featured skill</span>
                    </Checkbox>
                </Form.Item>

                <div className="flex justify-end gap-2">
                    <Button disabled={submitting} onClick={closeModal}>
                        Cancel
                    </Button>

                    <Button
                        type="primary"
                        htmlType="submit"
                        loading={submitting}
                        className="bg-primary! hover:bg-primary-lighter!"
                    >
                        {defaultValues ? "Update" : "Create"}
                    </Button>
                </div>
            </Form>
        </ConfigProvider>
    );
}

export default SkillForm;
