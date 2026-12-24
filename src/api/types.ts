export type ApiResponse<T> = {
    message: string;
    data: T;
};

export type ApiError = {
    message: string;
    code: string;
};

export type DataEnv = "server" | "local";

export type ApiRequest<T> = () => Promise<ApiResponse<T> | ApiError>;

/*
 * @returns true when the response is an ApiError (has a code field)
 */
export function isApiError(res: unknown): res is ApiError {
    return typeof res === "object" && res !== null && "code" in res;
}
