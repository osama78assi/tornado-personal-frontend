export type StatbyDay = {
    page: string;
    visitedAt: Date;
    session: string | null;
    source: string;
    count: number;
};

export type StatTotal = {
    page: string;
    count: number;
};

export type TrackPageArgs = {
    session: string;
    source: string;
}

export type TrackIndvPageArgs = {
    id: string | number,
} & TrackPageArgs

export type GetVisitsByDayParams = {
    limit?: number;
    from?: number;
    page?: string;
    dir?: "asc" | "desc";
    startDate?: string;
    endDate?: string;
};

export type GetVisitsByTotalParams = {
    page?: string;
    dir?: "asc" | "desc";
};

export type VisitsByDayResponse = {
    message: string;
    data: StatbyDay[];
    totalCount: number;
    totalPages: number;
};

export type VisitsByTotalResponse = {
    message: string;
    data: StatTotal[];
};