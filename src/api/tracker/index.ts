import type { AxiosInstance } from "axios";
import createAxiosInstance, { dataEnv, requestWithRefresh } from "../index";
import type { ApiError } from "../types";
import type {
    GetVisitsByDayParams,
    GetVisitsByTotalParams,
    StatTotal,
    StatbyDay,
    TrackIndvPageArgs,
    TrackPageArgs,
    VisitsByDayResponse,
    VisitsByTotalResponse,
} from "./types";

const BASE_PATH = "/api/v1/tracker/visits";

const endpoints = {
    projects: "/projects",
    project: (id: string | number) => `/projects/${id}`,

    experiences: "/experiences",
    experience: (id: string | number) => `/experiences/${id}`,

    skills: "/skills",
    aboutMe: "/about-me",
    home: "/home",
    contact: "/contact",

    byDay: "/by-day",
    byTotal: "/by-total",
};

let api: AxiosInstance | null;

if (dataEnv() === "server") {
    api = createAxiosInstance({ baseURL: BASE_PATH });
}

export async function trackProjects({ session, source }: TrackPageArgs) {
    // Fire and forget
    if (!api) {
        throw new Error("This feature isn't reachable from here...");
    }

    api.post(`${endpoints.projects}`, {
        session,
        source,
    });
}

export async function trackProject({ id, session, source }: TrackIndvPageArgs) {
    // Fire and forget
    if (!api) {
        throw new Error("This feature isn't reachable from here...");
    }

    api.post(`${endpoints.project(id)}`, {
        session,
        source,
    });
}

export async function trackExperiences({ session, source }: TrackPageArgs) {
    // Fire and forget
    if (!api) {
        throw new Error("This feature isn't reachable from here...");
    }

    api.post(`${endpoints.experiences}`, {
        session,
        source,
    });
}

export async function trackExperience({
    id,
    session,
    source,
}: TrackIndvPageArgs) {
    // Fire and forget
    if (!api) {
        throw new Error("This feature isn't reachable from here...");
    }

    api.post(`${endpoints.experience(id)}`, {
        session,
        source,
    });
}

export async function trackSkills({ session, source }: TrackPageArgs) {
    // Fire and forget
    if (!api) {
        throw new Error("This feature isn't reachable from here...");
    }

    api.post(`${endpoints.skills}`, {
        session,
        source,
    });
}

export async function trackAboutMe({ session, source }: TrackPageArgs) {
    // Fire and forget
    if (!api) {
        throw new Error("This feature isn't reachable from here...");
    }

    api.post(`${endpoints.aboutMe}`, {
        session,
        source,
    });
}

export async function trackHome({ session, source }: TrackPageArgs) {
    // Fire and forget
    if (!api) {
        throw new Error("This feature isn't reachable from here...");
    }

    api.post(`${endpoints.home}`, {
        session,
        source,
    });
}

export async function trackContact({ session, source }: TrackPageArgs) {
    // Fire and forget
    if (!api) {
        throw new Error("This feature isn't reachable from here...");
    }

    api.post(`${endpoints.contact}`, {
        session,
        source,
    });
}

function getByDayQuery(params: GetVisitsByDayParams) {
    const searchParams = new URLSearchParams();

    if (params.limit !== undefined)
        searchParams.set("limit", String(params.limit));

    if (params.from !== undefined)
        searchParams.set("from", String(params.from));

    if (params.page !== undefined && params.page !== "")
        searchParams.set("page", params.page);

    if (params.dir !== undefined) searchParams.set("dir", params.dir);

    if (params.startDate !== undefined)
        searchParams.set("startDate", params.startDate);

    if (params.endDate !== undefined)
        searchParams.set("endDate", params.endDate);

    const query = searchParams.toString();

    return query ? `?${query}` : "";
}

export function getVisitsByDay(
    params: GetVisitsByDayParams = {},
): Promise<VisitsByDayResponse | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const res = await api.get<VisitsByDayResponse | ApiError>(
            `${endpoints.byDay}${getByDayQuery(params)}`,
        );

        return res.data;
    }

    return requestWithRefresh<StatbyDay[]>(request) as Promise<
        VisitsByDayResponse | ApiError
    >;
}

export function getVisitsByTotal(
    params: GetVisitsByTotalParams = {},
): Promise<VisitsByTotalResponse | ApiError> {
    async function request() {
        if (!api) {
            throw new Error("This feature isn't reachable from here...");
        }

        const searchParams = new URLSearchParams();

        if (params.page !== undefined && params.page !== "")
            searchParams.set("page", params.page);

        if (params.dir !== undefined) searchParams.set("dir", params.dir);

        const query = searchParams.toString();

        const res = await api.get<VisitsByTotalResponse | ApiError>(
            `${endpoints.byTotal}${query ? `?${query}` : ""}`,
        );

        return res.data;
    }

    return requestWithRefresh<StatTotal[]>(request) as Promise<
        VisitsByTotalResponse | ApiError
    >;
}
