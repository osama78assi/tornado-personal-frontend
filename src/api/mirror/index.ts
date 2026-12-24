import createAxiosInstance from "..";
import type { ApiError } from "../types";

const BASE_PATH = "/api/v1/portfolio/mirror";

const endpoints = {
    mirror: "/",
};

const api = createAxiosInstance({ baseURL: BASE_PATH });

// That's it
export async function mirror() {
    return (await api.post<{ data: {} } | ApiError>(endpoints.mirror)).data;
}
