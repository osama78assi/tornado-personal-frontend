import type { ApiResponse } from "../types";
import type { Skill } from "../skill/types";

export type ProjectCategory = {
    id: string;
    title: string;
    createdAt: string;
    updatedAt: string;
};

// M:N join row — the actual category lives in the nested `category` field
export type ProjectCategoryJoin = {
    category: ProjectCategory;
};

// M:N join row — the actual skill lives in the nested `skill` field
export type ProjectSkill = {
    skill: Omit<Skill, "categories">;
};

export type Project = {
    id: string;
    title: string;
    content: string;
    summary: string | null;
    completionDate: string | null;
    isFeatured: boolean;
    coverPic: string | null;
    coverPicUrl: string | null;
    thumbnail: string | null;
    thumbnailUrl: string | null;
    video: string | null;
    videoUrl: string | null;
    categories: ProjectCategoryJoin[];
    skills: { skill: Omit<Skill, "categories"> }[];
    createdAt: string;
    updatedAt: string;
};

export type ProjectsListResponse = ApiResponse<Project[]> & {
    totalCount: number;
    totalPages: number;
};

export type ProjectCategoriesListResponse = ApiResponse<ProjectCategory[]> & {
    totalCount: number;
    totalPages: number;
};

export type GetProjectsParams = {
    limit?: number;
    from?: number;
    sort?: "title" | "completionDate" | "createdAt";
    dir?: "asc" | "desc";
    title?: string;
    skillId?: string | string[];
    categoryId?: string | string[];
    isFeatured?: 0 | 1;
};

export type GetProjectCategoriesParams = {
    limit?: number;
    from?: number;
    sort?: "id" | "title";
    dir?: "asc" | "desc";
    title?: string;
};

export type ProjectCategoryPayload = {
    title: string;
};

export type UpdatedProjectCategory = {
    id: string;
    title?: string;
};

export type CreateProjectPayload = {
    title: string;
    content: string;
    categoryId: string | string[];
    summary?: string;
    completionDate?: string | null;
    isFeatured?: boolean;
    skillId?: string | string[];
    coverPicObjectName?: string;
    thumbnailObjectName?: string;
    videoObjectName?: string;
};

export type UpdateProjectPayload = {
    title?: string;
    content?: string;
    summary?: string | null;
    completionDate?: string | null;
    isFeatured?: boolean;
    categoryId?: string | string[];
    skillId?: string | string[];
};

export type UpdatedProject = {
    id: string;
} & Partial<Omit<UpdateProjectPayload, "categoryId" | "skillId">> & {
        categories?: ProjectCategoryJoin[];
        skills?: ProjectSkill[];
    };

export type CoverPicSignedUrl = {
    url: string;
    objectName: string;
    contentType: string;
};

export type VideoUploadSession = {
    uploadId: string;
    objectName: string;
};

export type VideoPartSignedUrl = {
    partNumber: number;
    URL: string;
};

export type VideoPart = {
    PartNumber: number;
    ETag: string;
};

export type CoverPicContentType = "image/jpeg" | "image/png" | "image/webp";
export type VideoContentType = "video/mp4" | "video/webm" | "video/quicktime";

export function isSupportedCoverPicType(
    type: string,
): type is CoverPicContentType {
    return ["image/jpeg", "image/png", "image/webp"].includes(type);
}

export function supportedCoverPicTypes() {
    return ["JPEG", "PNG", "WebP"];
}

export function isSupportedVideoType(type: string): type is VideoContentType {
    return ["video/mp4", "video/webm", "video/quicktime"].includes(type);
}

export function supportedVideoTypes() {
    return ["MP4", "WebM", "QuickTime"];
}
