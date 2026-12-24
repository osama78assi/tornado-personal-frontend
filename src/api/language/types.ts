import type { ApiResponse } from "../types";

export type LanguageProficiency =
    | "Native"
    | "Proficient"
    | "Advanced"
    | "Upper-Intermediate"
    | "Intermediate"
    | "Elementary"
    | "Beginner";

export type Language = {
    id: string;
    language: string;
    proficiencyLevel: LanguageProficiency;
    createdAt: string;
    updatedAt: string;
};

export type LanguagesListResponse = ApiResponse<Language[]> & {
    totalCount: number;
    totalPages: number;
};

export type GetLanguagesParams = {
    limit?: number;
    from?: number;
    sort?: "language";
    dir?: "asc" | "desc";
    language?: string;
};

export type LanguagePayload = {
    language: string;
    proficiencyLevel: LanguageProficiency;
};

export type UpdateLanguagePayload = Partial<LanguagePayload>;

export type UpdatedLanguage = {
    id: string;
} & Partial<LanguagePayload>;
