import { useState } from "react";
import { App, Button, ConfigProvider, DatePicker, Form, Input } from "antd";
import dayjs from "dayjs";

import { updateExperience } from "../../api/experience";
import type {
    Experience,
    UpdateExperiencePayload,
    UpdatedExperience,
} from "../../api/experience/types";
import { isApiError } from "../../api/types";

type UpdateAttriFormProps = {
    experience: Experience;
    closeModal: () => void;
    onUpdate: (updated: UpdatedExperience) => void;
};

type UpdateAttriFormValues = {
    companyName: string;
    designation: string;
    location: string;
    startDate: dayjs.Dayjs;
    endDate?: dayjs.Dayjs | null;
};

function UpdateAttriForm({
    experience,
    closeModal,
    onUpdate,
}: UpdateAttriFormProps) {
    const { message } = App.useApp();
    const [form] = Form.useForm<UpdateAttriFormValues>();
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(values: UpdateAttriFormValues) {
        const payload: UpdateExperiencePayload = {};

        const companyName = values.companyName.trim();
        const designation = values.designation.trim();
        const location = values.location.trim();
        const startDate = values.startDate
            .format("YYYY-MM-DD");
        const endDate = values.endDate
            ? values.endDate.format("YYYY-MM-DD")
            : null;

        if (companyName !== experience.companyName)
            payload.companyName = companyName;

        if (designation !== experience.designation)
            payload.designation = designation;

        if (location !== experience.location) payload.location = location;

        if (startDate !== experience.startDate) payload.startDate = startDate;

        if (endDate !== experience.endDate) payload.endDate = endDate;

        if (Object.keys(payload).length === 0) {
            closeModal();

            return;
        }

        setSubmitting(true);

        try {
            const res = await updateExperience(experience.id, payload);

            if (isApiError(res)) {
                console.error("Failed to update experience:", res);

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
            console.error("Unexpected error while updating experience:", error);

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
                },
            }}
        >
            <Form
                form={form}
                layout="vertical"
                requiredMark={false}
                initialValues={{
                    companyName: experience.companyName,
                    designation: experience.designation,
                    location: experience.location,
                    startDate: dayjs(experience.startDate),
                    endDate: experience.endDate
                        ? dayjs(experience.endDate)
                        : null,
                }}
                onFinish={handleSubmit}
                disabled={submitting}
            >
                <Form.Item
                    label={
                        <span className="text-primary font-medium">
                            Company Name
                        </span>
                    }
                    name="companyName"
                    rules={[
                        { required: true, message: "Company name is required" },
                        {
                            max: 255,
                            message:
                                "Company name must be at most 255 characters",
                        },
                    ]}
                >
                    <Input placeholder="Acme Corp" className="rounded-lg" />
                </Form.Item>

                <Form.Item
                    label={
                        <span className="text-primary font-medium">
                            Designation
                        </span>
                    }
                    name="designation"
                    rules={[
                        { required: true, message: "Designation is required" },
                        {
                            max: 255,
                            message:
                                "Designation must be at most 255 characters",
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
                        { required: true, message: "Location is required" },
                        {
                            max: 255,
                            message: "Location must be at most 255 characters",
                        },
                    ]}
                >
                    <Input placeholder="Dubai, UAE" className="rounded-lg" />
                </Form.Item>

                <Form.Item
                    label={
                        <span className="text-primary font-medium">
                            Start Date
                        </span>
                    }
                    name="startDate"
                    rules={[
                        { required: true, message: "Start date is required" },
                        {
                            validator: function (_, value) {
                                if (value && value.isAfter(dayjs(), "day")) {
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
                                if (value && value.isAfter(dayjs(), "day")) {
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
                                        form.getFieldValue("startDate");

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

export default UpdateAttriForm;
