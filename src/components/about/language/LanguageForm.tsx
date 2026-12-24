import { useState } from "react";
import { App, Button, ConfigProvider, Form, Input, Select } from "antd";

import { createLanguage, updateLanguage } from "../../../api/language";
import type {
    Language,
    LanguagePayload,
    LanguageProficiency,
    UpdatedLanguage,
    UpdateLanguagePayload,
} from "../../../api/language/types";
import { isApiError } from "../../../api/types";

type LanguageFormProps = {
    defaultValues?: Language;
    closeModal: () => void;
    onCreate?: (language: Language) => void;
    onUpdate?: (language: UpdatedLanguage) => void;
};

type LanguageFormValues = {
    language: string;
    proficiencyLevel: LanguageProficiency;
};

const proficiencyLevels: LanguageProficiency[] = [
    "Native",
    "Proficient",
    "Advanced",
    "Upper-Intermediate",
    "Intermediate",
    "Elementary",
    "Beginner",
];

const proficiencyLevelOptions = proficiencyLevels.map((proficiencyLevel) => ({
    value: proficiencyLevel,
    label: proficiencyLevel,
}));

function LanguageForm({
    defaultValues,
    closeModal,
    onCreate,
    onUpdate,
}: LanguageFormProps) {
    const { message } = App.useApp();
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(values: LanguageFormValues) {
        setSubmitting(true);

        const languagePayload: LanguagePayload = {
            language: values.language.trim(),
            proficiencyLevel: values.proficiencyLevel,
        };

        try {
            if (defaultValues) {
                const payload: UpdateLanguagePayload = {};

                if (languagePayload.language !== defaultValues.language) {
                    payload.language = languagePayload.language;
                }

                if (
                    languagePayload.proficiencyLevel !==
                    defaultValues.proficiencyLevel
                ) {
                    payload.proficiencyLevel = languagePayload.proficiencyLevel;
                }

                if (Object.keys(payload).length === 0) {
                    closeModal();

                    return;
                }

                const res = await updateLanguage(defaultValues.id, payload);

                if (isApiError(res)) {
                    console.error("Failed to update language:", res);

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
                const res = await createLanguage(languagePayload);

                if (isApiError(res)) {
                    console.error("Failed to create language:", res);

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
            console.error("Unexpected error while saving language:", error);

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
                    Select: {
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
                    language: defaultValues?.language ?? "",
                    proficiencyLevel: defaultValues?.proficiencyLevel,
                }}
                onFinish={handleSubmit}
            >
                <Form.Item
                    label={
                        <span className="text-primary font-medium">
                            Language
                        </span>
                    }
                    name="language"
                    rules={[
                        { required: true, message: "Language is required" },
                        { whitespace: true, message: "Language is required" },
                    ]}
                >
                    <Input
                        placeholder="English"
                        disabled={submitting}
                        className="rounded-lg"
                    />
                </Form.Item>

                <Form.Item
                    label={
                        <span className="text-primary font-medium">
                            Proficiency level
                        </span>
                    }
                    name="proficiencyLevel"
                    rules={[
                        {
                            required: true,
                            message: "Proficiency level is required",
                        },
                    ]}
                >
                    <Select
                        placeholder="Select proficiency level"
                        disabled={submitting}
                        showSearch
                        optionFilterProp="label"
                        options={proficiencyLevelOptions}
                        className="w-full"
                    />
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

export default LanguageForm;
