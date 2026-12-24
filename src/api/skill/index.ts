import type { AxiosInstance } from "axios";
import createAxiosInstance, { dataEnv, requestWithRefresh } from "../index";
import type { ApiResponse, ApiError } from "../types";
import type {
    GetSkillCategoriesParams,
    GetSkillsParams,
    Skill,
    SkillCategoriesListResponse,
    SkillCategory,
    SkillCategoryPayload,
    SkillPayload,
    SkillsListResponse,
    UpdatedSkill,
    UpdatedSkillCategory,
    UpdateSkillCategoryPayload,
    UpdateSkillPayload,
} from "./types";

const BASE_PATH = "/api/v1/portfolio/skills";

const endpoints = {
    skills: "/",
    categories: "/categories/",
};

let api: AxiosInstance | null;

if (dataEnv() === "server") {
    api = createAxiosInstance({ baseURL: BASE_PATH });
}

function getSkillEndpoint(id: string) {
    return `/${id}`;
}

function getCategoryEndpoint(id: string) {
    return `/categories/${id}`;
}

function getSkillsQuery(params: GetSkillsParams) {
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

    if (params.categoryId !== undefined) {
        const categoryIds = Array.isArray(params.categoryId)
            ? params.categoryId
            : [params.categoryId];

        for (const categoryId of categoryIds) {
            searchParams.append("categoryId", categoryId);
        }
    }

    const query = searchParams.toString();

    return query ? `?${query}` : "";
}

function getSkillCategoriesQuery(params: GetSkillCategoriesParams) {
    const searchParams = new URLSearchParams();

    if (params.limit !== undefined)
        searchParams.set("limit", String(params.limit));

    if (params.from !== undefined)
        searchParams.set("from", String(params.from));

    if (params.sort !== undefined) searchParams.set("sort", params.sort);

    if (params.dir !== undefined) searchParams.set("dir", params.dir);

    if (params.title !== undefined) searchParams.set("title", params.title);

    if (params.id !== undefined) {
        const categoryIds = Array.isArray(params.id) ? params.id : [params.id];

        for (const categoryId of categoryIds) {
            searchParams.append("id", categoryId);
        }
    }

    const query = searchParams.toString();

    return query ? `?${query}` : "";
}

export async function getSkillCategories(
    params: GetSkillCategoriesParams = {},
): Promise<SkillCategoriesListResponse | ApiError> {
    if (!api) {
        let { default: data } = await import("../../data/skillCategories.json");

        if (params.title) {
            data = data.filter((cat) =>
                new RegExp(`.*${params.title}.*`, "i").test(cat.title),
            );
        }

        if (params.id) {
            const ids = Array.isArray(params.id) ? params.id : [params.id];

            data = data.filter((cat) => ids.includes(cat.id));
        }

        return {
            message: "Skill categories found",
            data,
            totalCount: data.length,
            totalPages: 1,
        };
    }

    const res = await api.get<SkillCategoriesListResponse | ApiError>(
        `${endpoints.categories}${getSkillCategoriesQuery(params)}`,
    );

    return res.data;
}

export async function getSkills(
    params: GetSkillsParams = {},
): Promise<SkillsListResponse | ApiError> {
    if (!api) {
        let { default: data } = await import("../../data/skills.json");

        if (params.categoryId) {
            const catIds = Array.isArray(params.categoryId)
                ? params.categoryId
                : [params.categoryId];

            data = data.filter((skill) => {
                let take = false;

                for (const cat of skill.categories) {
                    if (catIds.includes(cat.category.id)) {
                        take = true;
                        break;
                    }
                }

                return take;
            });
        }

        if (params.isFeatured) {
            data = data.filter((skill) => skill.isFeatured);
        }

        if (params.title) {
            data = data.filter((skill) => {
                new RegExp(`.*${params.title}.*`, "i").test(skill.title);
            });
        }

        if (params.sort === "title" && params.dir === "desc") {
            data = data.sort((a, b) => b.title.localeCompare(a.title));
        } else if (params.sort === "title" && params.dir === "asc") {
            data = data.sort((a, b) => a.title.localeCompare(b.title));
        }

        return {
            message: "Skills found",
            data,
            totalCount: data.length,
            totalPages: 1,
        };
    }

    const res = await api.get<SkillsListResponse | ApiError>(
        `${endpoints.skills}${getSkillsQuery(params)}`,
    );

    return res.data;
}

export async function getSkill(
    id: string,
): Promise<ApiResponse<Skill> | ApiError> {
    if (!api) {
        let { default: data } = await import("../../data/skills.json");

        data = data.filter((skill) => skill.id === id);

        if (data.length === 0) {
            return {
                code: "NOT_FOUND",
                message: "There is no skill with the provided id",
            };
        }

        return { message: "Skill found", data: data[0] };
    }

    const res = await api.get<ApiResponse<Skill> | ApiError>(
        getSkillEndpoint(id),
    );

    return res.data;
}

export function createSkill(
    payload: SkillPayload,
): Promise<ApiResponse<Skill> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.post<ApiResponse<Skill> | ApiError>(
            endpoints.skills,
            payload,
        );

        return res.data;
    }

    return requestWithRefresh<Skill>(request);
}

export function updateSkill(
    id: string,
    payload: UpdateSkillPayload,
): Promise<ApiResponse<UpdatedSkill> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.patch<ApiResponse<UpdatedSkill> | ApiError>(
            getSkillEndpoint(id),
            payload,
        );

        return res.data;
    }

    return requestWithRefresh<UpdatedSkill>(request);
}

export function deleteSkill(id: string): Promise<ApiResponse<null> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.delete<ApiResponse<null> | ApiError>(
            getSkillEndpoint(id),
        );

        return res.data;
    }

    return requestWithRefresh<null>(request);
}

export function createSkillCategory(
    payload: SkillCategoryPayload,
): Promise<ApiResponse<SkillCategory> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.post<ApiResponse<SkillCategory> | ApiError>(
            endpoints.categories,
            payload,
        );

        return res.data;
    }

    return requestWithRefresh<SkillCategory>(request);
}

export function updateSkillCategory(
    id: string,
    payload: UpdateSkillCategoryPayload,
): Promise<ApiResponse<UpdatedSkillCategory> | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.patch<
            ApiResponse<UpdatedSkillCategory> | ApiError
        >(getCategoryEndpoint(id), payload);

        return res.data;
    }

    return requestWithRefresh<UpdatedSkillCategory>(request);
}

export function deleteSkillCategory(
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
