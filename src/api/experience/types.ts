import type { ApiResponse } from "../types";
import type { Skill } from "../skill/types";

// M:N join row returned by the API — the actual skill lives in the nested `skill` field
export type ExperienceSkill = {
    skill: Omit<Skill, "categories"> | Skill;
};

export type CertificateContentType =
    | "application/pdf"
    | "image/jpeg"
    | "image/png"
    | "image/webp";

export type ExperienceCertificate = {
    objectName: string;
    url: string;
};

export type Highlight = {
    id: string;
    content: string;
    experienceId: string;
};

export type Experience = {
    id: string;
    companyName: string;
    designation: string;
    location: string;
    startDate: string;
    endDate: string | null;
    content: string | null;
    condCertificateId: string | null;
    expCertificateId: string | null;
    condCertificate: ExperienceCertificate | null;
    expCertificate: ExperienceCertificate | null;
    skills: ExperienceSkill[];
    highlights: Highlight[];
    createdAt: string;
    updatedAt: string;
};

export type ExperiencesListResponse = ApiResponse<Experience[]> & {
    totalCount: number;
    totalPages: number;
};

export type HighlightsListResponse = ApiResponse<Highlight[]>;

export type GetExperiencesParams = {
    limit?: number;
    from?: number;
    sort?: "startDate";
    dir?: "asc" | "desc";
    companyName?: string;
    designation?: string;
};

export type ExperiencePayload = {
    companyName: string;
    designation: string;
    location: string;
    startDate: string;
    endDate?: string | null;
    content?: string | null;
    condCertificateObjectName?: string;
    expCertificateObjectName?: string;
    skillId?: string | string[];
    highlights?: string[];
};

export type UpdateExperiencePayload = {
    companyName?: string;
    designation?: string;
    location?: string;
    startDate?: string;
    endDate?: string | null;
    content?: string | null;
    skillId?: string | string[];
};

export type UpdatedExperience = {
    id: string;
} & Partial<UpdateExperiencePayload>;

export type CertificateSignedUrl = {
    url: string;
    objectName: string;
    contentType: CertificateContentType;
};

export function supportedCertificateTypes() {
    return ["PDF", "JPEG", "PNG", "WebP"];
}

export function isSupportedCertificateType(
    type: string,
): type is CertificateContentType {
    return [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp",
    ].includes(type);
}
