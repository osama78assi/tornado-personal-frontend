import { useState } from "react";
import { Form, Input, Button, App } from "antd";
import { useNavigate } from "react-router-dom";

import { login } from "../../api/auth";
import { isApiError } from "../../api/types";
import { useAuth } from "../../context/AuthContext";

type LoginForm = {
    email: string;
    password: string;
};

function Login() {
    const { setUser } = useAuth();
    const { message } = App.useApp();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    async function handleSubmit(values: LoginForm) {
        setLoading(true);

        try {
            const res = await login(values);

            if (isApiError(res)) {
                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                setUser(res.data);
                message.success("Signed in successfully");
                navigate("/portfolio");
            }
        } catch {
            message.error("Something went wrong, please try again");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-dvh flex items-center justify-center bg-light">
            <div className="w-full max-w-sm border border-highlight rounded-2xl p-8 bg-white shadow-md">
                <h1 className="text-2xl font-bold text-primary mb-6">
                    Sign in
                </h1>

                <Form
                    layout="vertical"
                    onFinish={handleSubmit}
                    requiredMark={false}
                >
                    <Form.Item
                        label={
                            <span className="text-primary font-medium">
                                Email
                            </span>
                        }
                        name="email"
                        rules={[
                            { required: true, message: "Email is required" },
                            { type: "email", message: "Enter a valid email" },
                        ]}
                    >
                        <Input
                            placeholder="owner@example.com"
                            size="large"
                            className="rounded-lg"
                        />
                    </Form.Item>

                    <Form.Item
                        label={
                            <span className="text-primary font-medium">
                                Password
                            </span>
                        }
                        name="password"
                        rules={[
                            { required: true, message: "Password is required" },
                        ]}
                    >
                        <Input.Password
                            placeholder="••••••••"
                            size="large"
                            className="rounded-lg"
                        />
                    </Form.Item>

                    <Form.Item className="mb-0 mt-2">
                        <Button
                            type="primary"
                            htmlType="submit"
                            size="large"
                            loading={loading}
                            block
                            className="bg-primary! hover:bg-primary-lighter! transition-colors!"
                        >
                            Sign in
                        </Button>
                    </Form.Item>
                </Form>
            </div>
        </div>
    );
}

export default Login;
