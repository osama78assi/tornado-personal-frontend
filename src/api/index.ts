import axios from "axios";

import type { ApiResponse, ApiError, ApiRequest, DataEnv } from "./types";
import { isApiError } from "./types";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const DATA_ENV = import.meta.env.VITE_DATA_ENV;

const axiosInstances: ReturnType<typeof axios.create>[] = [];

/*
 * Creates and returns a configured axios instance.
 * All instances share cookie credentials and accept every HTTP status code
 * so callers decide what counts as an error.
 * If customConfig.baseURL is provided it is appended to the root base URL.
 * @param customConfig - optional overrides merged on top of the defaults
 * @returns axios instance
 */
export function createAxiosInstance(
    customConfig: Record<string, unknown> = {},
) {
    const { baseURL: path, ...rest } = customConfig;

    const instance = axios.create({
        baseURL: BASE_URL + (typeof path === "string" ? path : ""),
        headers: {
            "Content-Type": "application/json",
        },
        withCredentials: true,
        ...rest,
        validateStatus: () => true,
    });

    axiosInstances.push(instance);

    return instance;
}

async function retryRequest<T>(
    request: ApiRequest<T>,
    hasRefreshed: boolean,
): Promise<ApiResponse<T> | ApiError> {
    const res = await request();

    if (
        !isApiError(res) ||
        res.code !== "ACCESS_TOKEN_EXPIRED" ||
        hasRefreshed
    ) {
        return res;
    }

    const refreshRes = await axios.get<{ message: string } | ApiError>(
        `${BASE_URL}/api/v1/auth/refresh`,
        {
            withCredentials: true,
        },
    );

    if (isApiError(refreshRes.data)) {
        return refreshRes.data;
    }

    return retryRequest(request, true);
}

export function requestWithRefresh<T>(
    request: ApiRequest<T>,
): Promise<ApiResponse<T> | ApiError> {
    return retryRequest(request, false);
}

export function dataEnv(): DataEnv {
    return (DATA_ENV as string).toLowerCase() as DataEnv;
}

export default createAxiosInstance;
