import type { AxiosInstance } from "axios";
import createAxiosInstance, { dataEnv, requestWithRefresh } from "../index";
import type { ApiResponse, ApiError } from "../types";
import type {
    AboutMe,
    AboutMePayload,
    UpdatedAboutMe,
    UpdateAboutMePayload,
} from "./types";

const BASE_PATH = "/api/v1/portfolio/about-me";

const endpoints = {
    aboutMe: "/",
};

let api: AxiosInstance | null;

if (dataEnv() === "server") {
    api = createAxiosInstance({ baseURL: BASE_PATH });
}

export async function getAboutMe(): Promise<ApiResponse<AboutMe> | ApiError> {
    if (!api) {
        // Get the data from json files
        const { default: data } = await import("../../data/aboutMe.json");

        return { data, message: "About me found" };
    }

    const res = await api.get<ApiResponse<AboutMe> | ApiError>(
        endpoints.aboutMe,
    );

    return res.data;
}

export function createAboutMe(
    payload: AboutMePayload,
): Promise<ApiResponse<AboutMe> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.post<ApiResponse<AboutMe> | ApiError>(
            endpoints.aboutMe,
            payload,
        );

        return res.data;
    }

    return requestWithRefresh<AboutMe>(request);
}

export function updateAboutMe(
    payload: UpdateAboutMePayload,
): Promise<ApiResponse<UpdatedAboutMe> | ApiError> {
    async function request() {
        if (!api) {
            // In case the data was local. The create will just return the data
            const { default: data } = await import("../../data/aboutMe.json");
            return { data, message: "About me found" };
        }

        const res = await api.patch<ApiResponse<UpdatedAboutMe> | ApiError>(
            endpoints.aboutMe,
            payload,
        );

        return res.data;
    }

    return requestWithRefresh<UpdatedAboutMe>(request);
}
