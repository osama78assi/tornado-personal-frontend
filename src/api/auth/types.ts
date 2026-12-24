export type User = {
    id: string;
    email: string;
    firstname: string;
    lastname: string;
    createdAt: string;
    updatedAt: string;
};

export type LoginPayload = {
    email: string;
    password: string;
};
