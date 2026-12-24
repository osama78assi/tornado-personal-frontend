import type { ApiResponse } from "../types";

export type CertificateContentType =
    | "application/pdf"
    | "image/jpeg"
    | "image/png"
    | "image/webp";

export type EducationCertificate = {
    objectName: string;
    url: string | null;
};

export type Education = {
    id: string;
    title: string;
    provider: string | null;
    duration: string | null;
    certificateId: string | null;
    certificate: EducationCertificate | null;
    createdAt: string;
    updatedAt: string;
};

export type EducationsListResponse = ApiResponse<Education[]> & {
    totalCount: number;
    totalPages: number;
};

export type GetEducationsParams = {
    limit?: number;
    from?: number;
    sort?: "title";
    dir?: "asc" | "desc";
    title?: string;
};

export type EducationPayload = {
    title: string;
    provider?: string | null;
    duration?: string | null;
    certificateObjectName?: string;
};

export type UpdateEducationPayload = {
    title?: string;
    provider?: string | null;
    duration?: string | null;
};

export type UpdatedEducation = {
    id: string;
} & Partial<UpdateEducationPayload>;

export type CertificateSignedUrl = {
    url: string;
    objectName: string;
    contentType: CertificateContentType;
};

// This isn't type directly but it will be used for the same reasons, type checking and code safety
export function supportedCertificateTypes() {
    return ["PDF", "JPEG", "PNG", "Webp"];
}

export function isSupportedCertificateType(
    type: string,
): type is CertificateContentType {
    return [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp",
    ].includes(type as CertificateContentType);
}
