export type UserRole = "USER" | "ADMIN";

export interface User {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    createdAt: string;
}

export interface PublicUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    createdAt: string;
}

export interface CreateUserInput {
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
}

export interface RegisterInput {
    name: string;
    email: string;
    password: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface LoginResult {
    token: string;
    user: PublicUser;
}

export function toPublicUser(user: User): PublicUser {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
    };
}
