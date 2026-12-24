import type { AxiosInstance } from "axios";
import createAxiosInstance, { dataEnv, requestWithRefresh } from "../index";
import type { ApiResponse, ApiError } from "../types";
import type {
    GetLanguagesParams,
    Language,
    LanguagePayload,
    LanguagesListResponse,
    UpdatedLanguage,
    UpdateLanguagePayload,
} from "./types";

const BASE_PATH = "/api/v1/portfolio/languages";

const endpoints = {
    languages: "/",
};

let api: AxiosInstance | null;

if (dataEnv() === "server") {
    api = createAxiosInstance({ baseURL: BASE_PATH });
}

function getLanguageEndpoint(id: string) {
    return `/${id}`;
}

function getLanguagesQuery(params: GetLanguagesParams) {
    const searchParams = new URLSearchParams();

    if (params.limit !== undefined)
        searchParams.set("limit", String(params.limit));

    if (params.from !== undefined)
        searchParams.set("from", String(params.from));

    if (params.sort !== undefined) searchParams.set("sort", params.sort);

    if (params.dir !== undefined) searchParams.set("dir", params.dir);

    if (params.language !== undefined)
        searchParams.set("language", params.language);

    const query = searchParams.toString();

    return query ? `?${query}` : "";
}

export async function getLanguages(
    params: GetLanguagesParams = {},
): Promise<LanguagesListResponse | ApiError> {
    if (!api) {
        let { default: data } = await import("../../data/languages.json");

        if (params.language) {
            const exp = new RegExp(`.*${params.language}.*`, "i");
            data.filter((lang) => exp.test(lang.language));
        }

        if (params.sort === "language") {
            params.dir === "desc"
                ? data.sort((a, b) => b.language.localeCompare(a.language))
                : data.sort((a, b) => a.language.localeCompare(b.language));
        }

        return {
            message: "Languages found",
            data: data as Language[],
            totalCount: data.length,
            totalPages: 1,
        };
    }

    const res = await api.get<LanguagesListResponse | ApiError>(
        `${endpoints.languages}${getLanguagesQuery(params)}`,
    );

    return res.data;
}

export async function getLanguage(
    id: string,
): Promise<ApiResponse<Language> | ApiError> {
    if (!api) {
        let { default: data } = await import("../../data/languages.json");

        data = data.filter((lang) => lang.id === id);

        if (data.length === 0) {
            return {
                code: "NOT_FOUND",
                message: "There is no language with the provided id",
            };
        }

        return { message: "Language found", data: data[0] as Language };
    }

    const res = await api.get<ApiResponse<Language> | ApiError>(
        getLanguageEndpoint(id),
    );

    return res.data;
}

export function createLanguage(
    payload: LanguagePayload,
): Promise<ApiResponse<Language> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.post<ApiResponse<Language> | ApiError>(
            endpoints.languages,
            payload,
        );

        return res.data;
    }

    return requestWithRefresh<Language>(request);
}

export function updateLanguage(
    id: string,
    payload: UpdateLanguagePayload,
): Promise<ApiResponse<UpdatedLanguage> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.patch<ApiResponse<UpdatedLanguage> | ApiError>(
            getLanguageEndpoint(id),
            payload,
        );

        return res.data;
    }

    return requestWithRefresh<UpdatedLanguage>(request);
}

export function deleteLanguage(
    id: string,
): Promise<ApiResponse<null> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.delete<ApiResponse<null> | ApiError>(
            getLanguageEndpoint(id),
        );

        return res.data;
    }

    return requestWithRefresh<null>(request);
}
