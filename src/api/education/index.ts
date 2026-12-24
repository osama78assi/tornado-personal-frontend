import axios, { type AxiosInstance } from "axios";

import createAxiosInstance, { dataEnv, requestWithRefresh } from "../index";
import type { ApiResponse, ApiError } from "../types";
import type {
    CertificateContentType,
    CertificateSignedUrl,
    Education,
    EducationPayload,
    EducationsListResponse,
    GetEducationsParams,
    UpdatedEducation,
    UpdateEducationPayload,
} from "./types";

const BASE_PATH = "/api/v1/portfolio/educations";

const endpoints = {
    educations: "/",
    certificateSignedUrl: "/certificate/signed-url",
};

let api: AxiosInstance | null;

if (dataEnv() === "server") {
    api = createAxiosInstance({ baseURL: BASE_PATH });
}

function getEducationEndpoint(id: string) {
    return `/${id}`;
}

function getEducationCertificateEndpoint(id: string) {
    return `/${id}/certificate`;
}

function getEducationsQuery(params: GetEducationsParams) {
    const searchParams = new URLSearchParams();

    if (params.limit !== undefined)
        searchParams.set("limit", String(params.limit));

    if (params.from !== undefined)
        searchParams.set("from", String(params.from));

    if (params.sort !== undefined) searchParams.set("sort", params.sort);

    if (params.dir !== undefined) searchParams.set("dir", params.dir);

    if (params.title !== undefined) searchParams.set("title", params.title);

    const query = searchParams.toString();

    return query ? `?${query}` : "";
}

export async function getEducations(
    params: GetEducationsParams = {},
): Promise<EducationsListResponse | ApiError> {
    if (!api) {
        let { default: data } = await import("../../data/educations.json");

        if (params.title) {
            // Filter the data. sort and others
            data = data.filter((education) =>
                new RegExp(`.*${params.title}.*`, "i").test(education.title),
            );
        }

        if (params.sort) {
            data =
                params.dir === "desc"
                    ? data.sort((a, b) => b.title.localeCompare(a.title))
                    : data.sort((a, b) => a.title.localeCompare(b.title));
        }

        return {
            message: "Educations found",
            data,
            totalCount: data.length,
            totalPages: 1,
        };
    }

    const res = await api.get<EducationsListResponse | ApiError>(
        `${endpoints.educations}${getEducationsQuery(params)}`,
    );

    return res.data;
}

export async function getEducation(
    id: string,
): Promise<ApiResponse<Education> | ApiError> {
    if (!api) {
        let { default: data } = await import("../../data/educations.json");

        data = data.filter((education) => education.id === id);

        if (data.length === 0) {
            return {
                code: "NOT_FOUND",
                message: "There is no education with the provided id",
            };
        }

        return { message: "Education found", data: data[0] };
    }

    const res = await api.get<ApiResponse<Education> | ApiError>(
        getEducationEndpoint(id),
    );

    return res.data;
}

export function getCertificateUploadUrl(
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

export function createEducation(
    payload: EducationPayload,
): Promise<ApiResponse<Education> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.post<ApiResponse<Education> | ApiError>(
            endpoints.educations,
            payload,
        );

        return res.data;
    }

    return requestWithRefresh<Education>(request);
}

export function updateEducation(
    id: string,
    payload: UpdateEducationPayload,
): Promise<ApiResponse<UpdatedEducation> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.patch<ApiResponse<UpdatedEducation> | ApiError>(
            getEducationEndpoint(id),
            payload,
        );

        return res.data;
    }

    return requestWithRefresh<UpdatedEducation>(request);
}

export function attachEducationCertificate(
    id: string,
    certificateObjectName: string,
): Promise<ApiResponse<Education> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.put<ApiResponse<Education> | ApiError>(
            getEducationCertificateEndpoint(id),
            { certificateObjectName },
        );

        return res.data;
    }

    return requestWithRefresh<Education>(request);
}

export function deleteEducationCertificate(
    id: string,
): Promise<ApiResponse<null> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.delete<ApiResponse<null> | ApiError>(
            getEducationCertificateEndpoint(id),
        );

        return res.data;
    }

    return requestWithRefresh<null>(request);
}

export function deleteEducation(
    id: string,
): Promise<ApiResponse<null> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.delete<ApiResponse<null> | ApiError>(
            getEducationEndpoint(id),
        );

        return res.data;
    }

    return requestWithRefresh<null>(request);
}
