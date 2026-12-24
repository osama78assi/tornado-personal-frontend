import axios, { type AxiosInstance } from "axios";

import createAxiosInstance, { dataEnv, requestWithRefresh } from "../index";
import type { ApiResponse, ApiError } from "../types";
import type {
    CertificateContentType,
    CertificateSignedUrl,
    Experience,
    ExperiencePayload,
    ExperiencesListResponse,
    GetExperiencesParams,
    Highlight,
    HighlightsListResponse,
    UpdatedExperience,
    UpdateExperiencePayload,
} from "./types";

const BASE_PATH = "/api/v1/portfolio/experiences";

const endpoints = {
    experiences: "/",
    certificateSignedUrl: "/certificate/signed-url",
};

let api: AxiosInstance | null;

if (dataEnv() === "server") {
    api = createAxiosInstance({ baseURL: BASE_PATH });
}

function getExperienceEndpoint(id: string) {
    return `/${id}`;
}

function getExperiencesQuery(params: GetExperiencesParams) {
    const searchParams = new URLSearchParams();

    if (params.limit !== undefined)
        searchParams.set("limit", String(params.limit));

    if (params.from !== undefined)
        searchParams.set("from", String(params.from));

    if (params.sort !== undefined) searchParams.set("sort", params.sort);

    if (params.dir !== undefined) searchParams.set("dir", params.dir);

    if (params.companyName !== undefined)
        searchParams.set("companyName", params.companyName);

    if (params.designation !== undefined)
        searchParams.set("designation", params.designation);

    const query = searchParams.toString();

    return query ? `?${query}` : "";
}

export async function getExperiences(
    params: GetExperiencesParams = {},
): Promise<ExperiencesListResponse | ApiError> {
    if (!api) {
        let { default: data } = await import("../../data/experiences.json");

        if (params.companyName) {
            const expression = new RegExp(`.*${params.companyName}.*`, "i");
            data = data.filter((exp) => expression.test(exp.companyName));
        }

        if (params.designation) {
            const expression = new RegExp(`.*${params.designation}.*`, "i");
            data = data.filter((exp) => expression.test(exp.designation));
        }

        if (params.sort) {
            data =
                params.dir === "desc"
                    ? data.sort(
                          (a, b) =>
                              new Date(b.startDate).getTime() -
                              new Date(a.startDate).getTime(),
                      )
                    : data.sort(
                          (a, b) =>
                              new Date(a.startDate).getTime() -
                              new Date(b.startDate).getTime(),
                      );
        }

        return {
            data,
            message: "Experiences found",
            totalCount: data.length,
            totalPages: 1,
        };
    }
    const res = await api.get<ExperiencesListResponse | ApiError>(
        `${endpoints.experiences}${getExperiencesQuery(params)}`,
    );

    return res.data;
}

export async function getExperience(
    id: string,
): Promise<ApiResponse<Experience> | ApiError> {
    if (!api) {
        let { default: data } = await import("../../data/experiences.json");

        data = data.filter((experience) => experience.id === id);

        if (data.length === 0) {
            return {
                code: "NOT_FOUND",
                message: "There is no experience with the provided id",
            };
        }

        return { message: "Experience found", data: data[0] };
    }

    const res = await api.get<ApiResponse<Experience> | ApiError>(
        getExperienceEndpoint(id),
    );

    return res.data;
}

export function getCertificateSignedUrl(
    contentType: CertificateContentType,
): Promise<ApiResponse<CertificateSignedUrl> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.post<
            ApiResponse<CertificateSignedUrl> | ApiError
        >(endpoints.certificateSignedUrl, { contentType });

        return res.data;
    }

    return requestWithRefresh<CertificateSignedUrl>(request);
}

export async function uploadCertificateFile(
    url: string,
    file: File,
    contentType: CertificateContentType,
) {
    if (!api) {
        throw new Error("This feature isn't reachable from here...");
    }

    await axios.put(url, file, {
        headers: {
            "Content-Type": contentType,
        },
    });
}

export function createExperience(
    payload: ExperiencePayload,
): Promise<ApiResponse<Experience> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.post<ApiResponse<Experience> | ApiError>(
            endpoints.experiences,
            payload,
        );

        return res.data;
    }

    return requestWithRefresh<Experience>(request);
}

export function updateExperience(
    id: string,
    payload: UpdateExperiencePayload,
): Promise<ApiResponse<UpdatedExperience> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.patch<ApiResponse<UpdatedExperience> | ApiError>(
            getExperienceEndpoint(id),
            payload,
        );

        return res.data;
    }

    return requestWithRefresh<UpdatedExperience>(request);
}

export function attachCondCertificate(
    id: string,
    certificateObjectName: string,
): Promise<ApiResponse<Experience> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.put<ApiResponse<Experience> | ApiError>(
            `/${id}/cond-certificate`,
            { certificateObjectName },
        );

        return res.data;
    }

    return requestWithRefresh<Experience>(request);
}

export function attachExpCertificate(
    id: string,
    certificateObjectName: string,
): Promise<ApiResponse<Experience> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.put<ApiResponse<Experience> | ApiError>(
            `/${id}/exp-certificate`,
            { certificateObjectName },
        );

        return res.data;
    }

    return requestWithRefresh<Experience>(request);
}

export function deleteCondCertificate(
    id: string,
): Promise<ApiResponse<null> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.delete<ApiResponse<null> | ApiError>(
            `/${id}/cond-certificate`,
        );

        return res.data;
    }

    return requestWithRefresh<null>(request);
}

export function deleteExpCertificate(
    id: string,
): Promise<ApiResponse<null> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.delete<ApiResponse<null> | ApiError>(
            `/${id}/exp-certificate`,
        );

        return res.data;
    }

    return requestWithRefresh<null>(request);
}

export function deleteExperience(
    id: string,
): Promise<ApiResponse<null> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.delete<ApiResponse<null> | ApiError>(
            getExperienceEndpoint(id),
        );

        return res.data;
    }

    return requestWithRefresh<null>(request);
}

export async function getHighlights(
    experienceId: string,
): Promise<HighlightsListResponse | ApiError> {
    if (!api) {
        let { default: data } = await import("../../data/experiences.json");

        data = data.filter((exp) => exp.id === experienceId);

        if (data.length === 0) {
            return {
                code: "NOT_FOUND",
                message: "There is no experience with the provided id",
            };
        }

        return {
            message: "Experience highlights found",
            data: data[0].highlights,
        };
    }

    const res = await api.get<HighlightsListResponse | ApiError>(
        `/${experienceId}/highlights`,
    );

    return res.data;
}

export function createHighlights(
    experienceId: string,
    contents: string[],
): Promise<HighlightsListResponse | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.post<HighlightsListResponse | ApiError>(
            `/${experienceId}/highlights`,
            { contents },
        );

        return res.data;
    }

    return requestWithRefresh<Highlight[]>(request);
}

export function updateHighlight(
    experienceId: string,
    highlightId: string,
    content: string,
): Promise<ApiResponse<Highlight> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.patch<ApiResponse<Highlight> | ApiError>(
            `/${experienceId}/highlights/${highlightId}`,
            { content },
        );

        return res.data;
    }

    return requestWithRefresh<Highlight>(request);
}

export function deleteHighlight(
    experienceId: string,
    highlightId: string,
): Promise<ApiResponse<null> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.delete<ApiResponse<null> | ApiError>(
            `/${experienceId}/highlights/${highlightId}`,
        );

        return res.data;
    }

    return requestWithRefresh<null>(request);
}
