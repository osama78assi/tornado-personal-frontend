import axios, { type AxiosInstance } from "axios";

import createAxiosInstance, { dataEnv, requestWithRefresh } from "../index";
import type { ApiResponse, ApiError } from "../types";
import type {
    CoverPicContentType,
    CoverPicSignedUrl,
    CreateProjectPayload,
    GetProjectCategoriesParams,
    GetProjectsParams,
    Project,
    ProjectCategoriesListResponse,
    ProjectCategory,
    ProjectCategoryPayload,
    ProjectsListResponse,
    UpdatedProject,
    UpdatedProjectCategory,
    UpdateProjectPayload,
    VideoContentType,
    VideoPart,
    VideoPartSignedUrl,
    VideoUploadSession,
} from "./types";

const BASE_PATH = "/api/v1/portfolio/projects";

const endpoints = {
    projects: "/",
    coverPicSignedUrl: "/cover-pic/signed-url",
    thumbnailSignedUrl: "/thumbnail/signed-url",
    videoUploadId: "/video/upload-id",
    videoPartsSignedUrl: "/video/parts/signed-url",
    videoParts: "/video/parts",
    categories: "/categories/",
};

let api: AxiosInstance | null;

if (dataEnv() === "server") {
    api = createAxiosInstance({ baseURL: BASE_PATH });
}

function getProjectEndpoint(id: string) {
    return `/${id}`;
}

function getProjectsQuery(params: GetProjectsParams) {
    const searchParams = new URLSearchParams();

    if (params.limit !== undefined)
        searchParams.set("limit", String(params.limit));

    if (params.from !== undefined)
        searchParams.set("from", String(params.from));

    if (params.sort !== undefined) searchParams.set("sort", params.sort);

    if (params.dir !== undefined) searchParams.set("dir", params.dir);

    if (params.title !== undefined) searchParams.set("title", params.title);

    if (params.isFeatured !== undefined) {
        searchParams.set("isFeatured", String(params.isFeatured));
    }

    if (params.skillId !== undefined) {
        const ids = Array.isArray(params.skillId)
            ? params.skillId
            : [params.skillId];

        for (const id of ids) {
            searchParams.append("skillId", id);
        }
    }

    if (params.categoryId !== undefined) {
        const ids = Array.isArray(params.categoryId)
            ? params.categoryId
            : [params.categoryId];

        for (const id of ids) {
            searchParams.append("categoryId", id);
        }
    }

    const query = searchParams.toString();

    return query ? `?${query}` : "";
}

function getProjectCategoriesQuery(params: GetProjectCategoriesParams) {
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

export async function getProjects(
    params: GetProjectsParams = {},
): Promise<ProjectsListResponse | ApiError> {
    if (!api) {
        let { default: data } = await import("../../data/projects.json");

        if (params.categoryId) {
            const catIds = Array.isArray(params.categoryId)
                ? params.categoryId
                : [params.categoryId];

            data = data.filter((project) => {
                let take = false;

                for (const cat of project.categories) {
                    if (catIds.includes(cat.category.id)) {
                        take = true;
                        break;
                    }
                }

                return take;
            });
        }

        if (params.isFeatured) {
            data = data.filter((project) => project.isFeatured);
        }

        if (params.skillId) {
            const skillIds = Array.isArray(params.skillId)
                ? params.skillId
                : [params.skillId];

            data = data.filter((project) => {
                let take = false;

                for (const skill of project.skills) {
                    if (skillIds.includes(skill.skill.id)) {
                        take = true;
                        break;
                    }
                }

                return take;
            });
        }

        if (params.title) {
            data = data.filter((project) => {
                new RegExp(`.*${params.title}.*`, "i").test(project.title);
            });
        }

        if (params.sort === "completionDate" && params.dir === "desc") {
            data = data.sort((a, b) => {
                if (a.completionDate === null) return -1;
                if (b.completionDate === null) return 1;
                return (
                    new Date(b.completionDate).getTime() -
                    new Date(a.completionDate).getTime()
                );
            });
        } else if (params.sort === "completionDate" && params.dir === "asc") {
            data = data.sort((a, b) => {
                if (a.completionDate === null) return 1;
                if (b.completionDate === null) return -1;
                return (
                    new Date(a.completionDate).getTime() -
                    new Date(b.completionDate).getTime()
                );
            });
        }

        if (params.sort === "createdAt" && params.dir === "desc") {
            data = data.sort(
                (a, b) =>
                    new Date(b.createdAt).getTime() -
                    new Date(a.createdAt).getTime(),
            );
        } else if (params.sort === "createdAt" && params.dir === "asc") {
            data = data.sort(
                (a, b) =>
                    new Date(a.createdAt).getTime() -
                    new Date(b.createdAt).getTime(),
            );
        }

        if (params.sort === "title" && params.dir === "desc") {
            data = data.sort((a, b) => b.title.localeCompare(a.title));
        } else if (params.sort === "title" && params.dir === "asc") {
            data = data.sort((a, b) => a.title.localeCompare(b.title));
        }

        return {
            message: "Projects found",
            data: data,
            totalCount: data.length,
            totalPages: 1,
        };
    }
    const res = await api.get<ProjectsListResponse | ApiError>(
        `${endpoints.projects}${getProjectsQuery(params)}`,
    );

    return res.data;
}

export async function getProject(
    id: string,
): Promise<ApiResponse<Project> | ApiError> {
    if (!api) {
        let { default: data } = await import("../../data/projects.json");

        data = data.filter((project) => project.id === id);

        if (data.length === 0) {
            return {
                code: "NOT_FOUND",
                message: "There is no project with the provided id",
            };
        }

        return { message: "Porject found", data: data[0] };
    }
    const res = await api.get<ApiResponse<Project> | ApiError>(
        getProjectEndpoint(id),
    );

    return res.data;
}

export async function getProjectCategories(
    params: GetProjectCategoriesParams = {},
): Promise<ProjectCategoriesListResponse | ApiError> {
    if (!api) {
        let { default: data } =
            await import("../../data/projectCategories.json");

        if (params.title) {
            data = data.filter((cat) =>
                new RegExp(`.*${params.title}.*`, "i").test(cat.title),
            );
        }

        return {
            message: "Project categories found",
            data,
            totalCount: data.length,
            totalPages: 1,
        };
    }

    const res = await api.get<ProjectCategoriesListResponse | ApiError>(
        `${endpoints.categories}${getProjectCategoriesQuery(params)}`,
    );

    return res.data;
}

export function getCoverPicSignedUrl(
    contentType: CoverPicContentType,
): Promise<ApiResponse<CoverPicSignedUrl> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.post<ApiResponse<CoverPicSignedUrl> | ApiError>(
            endpoints.coverPicSignedUrl,
            { contentType },
        );

        return res.data;
    }

    return requestWithRefresh<CoverPicSignedUrl>(request);
}

export function getThumbnailSignedUrl(
    contentType: CoverPicContentType,
): Promise<ApiResponse<CoverPicSignedUrl> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.post<ApiResponse<CoverPicSignedUrl> | ApiError>(
            endpoints.thumbnailSignedUrl,
            { contentType },
        );

        return res.data;
    }

    return requestWithRefresh<CoverPicSignedUrl>(request);
}

// Shared by cover pics and thumbnails — both are plain PUT uploads to a presigned R2 URL
export async function uploadImageFile(
    url: string,
    file: File,
    contentType: CoverPicContentType,
) {
    if (!api) {
        throw new Error("This feature isn't reachable from here...");
    }

    await axios.put(url, file, {
        headers: { "Content-Type": contentType },
    });
}

export function createProject(
    payload: CreateProjectPayload,
): Promise<ApiResponse<Project> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.post<ApiResponse<Project> | ApiError>(
            endpoints.projects,
            payload,
        );

        return res.data;
    }

    return requestWithRefresh<Project>(request);
}

export function updateProject(
    id: string,
    payload: UpdateProjectPayload,
): Promise<ApiResponse<UpdatedProject> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.patch<ApiResponse<UpdatedProject> | ApiError>(
            getProjectEndpoint(id),
            payload,
        );

        return res.data;
    }

    return requestWithRefresh<UpdatedProject>(request);
}

export function attachCoverPic(
    id: string,
    coverPicObjectName: string,
): Promise<
    | ApiResponse<{ id: string; coverPic: string; coverPicUrl: string }>
    | ApiError
> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.put<
            | ApiResponse<{ id: string; coverPic: string; coverPicUrl: string }>
            | ApiError
        >(`/${id}/cover-pic`, { coverPicObjectName });

        return res.data;
    }

    return requestWithRefresh<{
        id: string;
        coverPic: string;
        coverPicUrl: string;
    }>(request);
}

export function deleteCoverPic(
    id: string,
): Promise<ApiResponse<null> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.delete<ApiResponse<null> | ApiError>(
            `/${id}/cover-pic`,
        );

        return res.data;
    }

    return requestWithRefresh<null>(request);
}

export function attachThumbnail(
    id: string,
    thumbnailObjectName: string,
): Promise<
    | ApiResponse<{ id: string; thumbnail: string; thumbnailUrl: string }>
    | ApiError
> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.put<
            | ApiResponse<{
                  id: string;
                  thumbnail: string;
                  thumbnailUrl: string;
              }>
            | ApiError
        >(`/${id}/thumbnail`, { thumbnailObjectName });

        return res.data;
    }

    return requestWithRefresh<{
        id: string;
        thumbnail: string;
        thumbnailUrl: string;
    }>(request);
}

export function deleteThumbnail(
    id: string,
): Promise<ApiResponse<null> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.delete<ApiResponse<null> | ApiError>(
            `/${id}/thumbnail`,
        );

        return res.data;
    }

    return requestWithRefresh<null>(request);
}

export function initiateVideoUpload(
    contentType: VideoContentType,
): Promise<ApiResponse<VideoUploadSession> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.post<ApiResponse<VideoUploadSession> | ApiError>(
            endpoints.videoUploadId,
            { contentType },
        );

        return res.data;
    }

    return requestWithRefresh<VideoUploadSession>(request);
}

export function getVideoPartsSignedUrls(
    uploadId: string,
    objectName: string,
    partsNumbers: number[],
): Promise<ApiResponse<VideoPartSignedUrl[]> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const searchParams = new URLSearchParams();

        searchParams.set("uploadId", uploadId);
        searchParams.set("objectName", objectName);

        for (const n of partsNumbers) {
            searchParams.append("partsNumbers", String(n));
        }

        const res = await api.get<ApiResponse<VideoPartSignedUrl[]> | ApiError>(
            `${endpoints.videoPartsSignedUrl}?${searchParams.toString()}`,
        );

        return res.data;
    }

    return requestWithRefresh<VideoPartSignedUrl[]>(request);
}

export function completeVideoUpload(
    uploadId: string,
    objectName: string,
    parts: VideoPart[],
): Promise<ApiResponse<string> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.post<ApiResponse<string> | ApiError>(
            endpoints.videoParts,
            {
                uploadId,
                objectName,
                parts,
            },
        );

        return res.data;
    }

    return requestWithRefresh<string>(request);
}

export function attachVideo(
    id: string,
    videoObjectName: string,
): Promise<
    ApiResponse<{ id: string; video: string; videoUrl: string }> | ApiError
> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.put<
            | ApiResponse<{ id: string; video: string; videoUrl: string }>
            | ApiError
        >(`/${id}/video`, { videoObjectName });

        return res.data;
    }

    return requestWithRefresh<{ id: string; video: string; videoUrl: string }>(
        request,
    );
}

export function deleteVideo(id: string): Promise<ApiResponse<null> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.delete<ApiResponse<null> | ApiError>(
            `/${id}/video`,
        );

        return res.data;
    }

    return requestWithRefresh<null>(request);
}

export function deleteProject(
    id: string,
): Promise<ApiResponse<null> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.delete<ApiResponse<null> | ApiError>(
            getProjectEndpoint(id),
        );

        return res.data;
    }

    return requestWithRefresh<null>(request);
}

function getCategoryEndpoint(id: string) {
    return `/categories/${id}`;
}

export function createProjectCategory(
    payload: ProjectCategoryPayload,
): Promise<ApiResponse<ProjectCategory> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.post<ApiResponse<ProjectCategory> | ApiError>(
            endpoints.categories,
            payload,
        );

        return res.data;
    }

    return requestWithRefresh<ProjectCategory>(request);
}

export function updateProjectCategory(
    id: string,
    payload: ProjectCategoryPayload,
): Promise<ApiResponse<UpdatedProjectCategory> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.patch<
            ApiResponse<UpdatedProjectCategory> | ApiError
        >(getCategoryEndpoint(id), payload);

        return res.data;
    }

    return requestWithRefresh<UpdatedProjectCategory>(request);
}

export function deleteProjectCategory(
    id: string,
): Promise<ApiResponse<null> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.delete<ApiResponse<null> | ApiError>(
            getCategoryEndpoint(id),
        );

        return res.data;
    }

    return requestWithRefresh<null>(request);
}
