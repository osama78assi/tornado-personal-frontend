import type { AxiosInstance } from "axios";
import createAxiosInstance, { dataEnv, requestWithRefresh } from "../index";
import type { ApiResponse, ApiError } from "../types";
import type { LoginPayload, User } from "./types";

const BASE_PATH = "/api/v1/auth";

const endpoints = {
    login: "/login",
    logout: "/logout",
    me: "/me",
};

let api: AxiosInstance | null;

if (dataEnv() === "server") {
    api = createAxiosInstance({ baseURL: BASE_PATH });
}

export function login(
    payload: LoginPayload,
): Promise<ApiResponse<User> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("Authentication isn't reachable from here...");
        }
        const res = await api.post<ApiResponse<User> | ApiError>(
            endpoints.login,
            payload,
        );

        return res.data;
    }

    return requestWithRefresh<User>(request);
}

export function getMe(): Promise<ApiResponse<User> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("Authentication isn't reachable from here...");
        }
        const res = await api.get<ApiResponse<User> | ApiError>(endpoints.me);

        return res.data;
    }

    return requestWithRefresh<User>(request);
}

export async function logout(): Promise<void> {
    if (!api) {
        throw new Error("Authentication isn't reachable from here...");
    }
    await api.post(endpoints.logout);
}
