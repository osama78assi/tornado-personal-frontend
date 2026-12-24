import type { ApiResponse } from "../types";

export type SkillCategory = {
    id: string;
    title: string;
    createdAt: string;
    updatedAt: string;
};

// M:N join row returned by the API — the actual category lives in the nested `category` field
export type SkillSkillCategory = {
    category: SkillCategory;
};

export type Skill = {
    id: string;
    title: string;
    icon: string;
    isFeatured: boolean;
    createdAt: string;
    updatedAt: string;
    categories: SkillSkillCategory[];
};

export type SkillsListResponse = ApiResponse<Skill[]> & {
    totalCount: number;
    totalPages: number;
};

export type SkillCategoriesListResponse = ApiResponse<SkillCategory[]> & {
    totalCount: number;
    totalPages: number;
};

export type GetSkillCategoriesParams = {
    limit?: number;
    from?: number;
    sort?: "id" | "title";
    dir?: "asc" | "desc";
    id?: string | string[];
    title?: string;
};

export type GetSkillsParams = {
    limit?: number;
    from?: number;
    sort?: "title";
    dir?: "asc" | "desc";
    categoryId?: string | string[];
    title?: string;
    isFeatured?: 0 | 1;
};

export type SkillPayload = {
    title: string;
    icon: string;
    categoryId: string | string[];
    isFeatured?: boolean;
};

export type UpdateSkillPayload = Partial<Omit<SkillPayload, "categoryId">> & {
    categoryId?: string | string[];
};

export type UpdatedSkill = {
    id: string;
    categories?: SkillSkillCategory[];
} & Partial<Omit<SkillPayload, "categoryId">>;

export type SkillCategoryPayload = {
    title: string;
};

export type UpdateSkillCategoryPayload = Partial<SkillCategoryPayload>;

export type UpdatedSkillCategory = {
    id: string;
} & Partial<UpdateSkillCategoryPayload>;
