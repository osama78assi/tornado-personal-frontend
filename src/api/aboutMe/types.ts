export type AboutMe = {
    id: string;
    designations: string[];
    summary: string;
    createdAt: string;
    updatedAt: string;
};

export type AboutMePayload = {
    designations: string[];
    summary: string;
};

export type UpdateAboutMePayload = Partial<AboutMePayload>;

export type UpdatedAboutMe = {
    id: string;
} & Partial<AboutMePayload>;
