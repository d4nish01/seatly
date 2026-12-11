import jwt from "jsonwebtoken";
import { randomBytes } from "node:crypto";

import { UserRepository } from "../repositories/user.repository";

import {
    PublicUser,
    UserRole,
    RegisterInput,
    LoginResult,
    toPublicUser
} from "../models/user.model";

import {
    hashPassword,
    verifyPassword
} from "../utils/password";

import { AppError } from "../utils/app-error";

export class AuthService {
    private readonly dummyHash =
        `scrypt:${randomBytes(16).toString("hex")}:${randomBytes(64).toString("hex")}`;

    constructor(
        private readonly repository: UserRepository,
        private readonly jwtSecret: string
    ) {}

    private requireObject(
        input: unknown
    ): Record<string, unknown> {
        if (
            typeof input !== "object" ||
            input === null ||
            Array.isArray(input)
        ) {
            throw new AppError(400, "Invalid request body");
        }

        return input as Record<string, unknown>;
    }

    private validateName(value: unknown): string {
        if (
            typeof value !== "string" ||
            value.trim().length === 0 ||
            value.trim().length > 100
        ) {
            throw new AppError(400, "Invalid name");
        }

        return value.trim();
    }

    private validateEmail(value: unknown): string {
        if (typeof value !== "string") {
            throw new AppError(400, "Invalid email");
        }

        const email = value.trim().toLowerCase();

        if (
            email.length > 254 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {
            throw new AppError(400, "Invalid email");
        }

        return email;
    }

    private validatePassword(value: unknown): string {
        if (
            typeof value !== "string" ||
            value.length < 8 ||
            value.length > 128
        ) {
            throw new AppError(
                400,
                "Password must contain 8 to 128 characters"
            );
        }

        return value;
    }

    private validateRegistration(
        input: unknown
    ): RegisterInput {
        const data = this.requireObject(input);

        if ("role" in data) {
            throw new AppError(
                400,
                "Role cannot be supplied during registration"
            );
        }

        return {
            name: this.validateName(data.name),
            email: this.validateEmail(data.email),
            password: this.validatePassword(data.password)
        };
    }

    private async createAccount(
        input: unknown,
        role: UserRole
    ): Promise<PublicUser> {
        const data = this.validateRegistration(input);

        if (this.repository.findByEmail(data.email)) {
            throw new AppError(409, "Email already registered");
        }

        const passwordHash = await hashPassword(data.password);

        try {
            const user = this.repository.create({
                name: data.name,
                email: data.email,
                passwordHash,
                role
            });

            return toPublicUser(user);
        } catch (error) {
            if (
                typeof error === "object" &&
                error !== null &&
                "code" in error &&
                error.code === "SQLITE_CONSTRAINT_UNIQUE"
            ) {
                throw new AppError(
                    409,
                    "Email already registered"
                );
            }

            throw error;
        }
    }

    async register(input: unknown): Promise<PublicUser> {
        return this.createAccount(input, "USER");
    }

    async createAdmin(input: unknown): Promise<PublicUser> {
        return this.createAccount(input, "ADMIN");
    }

    async login(input: unknown): Promise<LoginResult> {
        const data = this.requireObject(input);

        const email = this.validateEmail(data.email);

        if (
            typeof data.password !== "string" ||
            data.password.length === 0 ||
            data.password.length > 128
        ) {
            throw new AppError(400, "Invalid password");
        }

        const password = data.password;
        const user = this.repository.findByEmail(email);

        const valid = await verifyPassword(
            password,
            user?.passwordHash ?? this.dummyHash
        );

        if (!user || !valid) {
            throw new AppError(
                401,
                "Invalid email or password"
            );
        }

        const token = jwt.sign(
            {
                sub: user.id,
                role: user.role
            },
            this.jwtSecret,
            {
                algorithm: "HS256",
                expiresIn: "1h"
            }
        );

        return {
            token,
            user: toPublicUser(user)
        };
    }
}
