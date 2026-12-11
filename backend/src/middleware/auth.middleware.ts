import {
    Request,
    Response,
    NextFunction
} from "express";

import jwt from "jsonwebtoken";

import { UserRepository } from "../repositories/user.repository";
import { UserRole } from "../models/user.model";
import { AppError } from "../utils/app-error";

export interface AuthUser {
    id: string;
    role: UserRole;
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
        }
    }
}

export function authenticate(
    secret: string,
    users: UserRepository
) {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ): void => {
        const header = req.headers.authorization;

        if (!header) {
            next(new AppError(
                401,
                "Authentication required"
            ));
            return;
        }

        const match = /^Bearer (\S+)$/i.exec(header);

        if (!match) {
            next(new AppError(
                401,
                "Invalid authorization header"
            ));
            return;
        }

        let payload: jwt.JwtPayload | string;

        try {
            payload = jwt.verify(
                match[1],
                secret,
                { algorithms: ["HS256"] }
            );
        } catch {
            next(new AppError(
                401,
                "Invalid or expired token"
            ));
            return;
        }

        if (
            typeof payload === "string" ||
            typeof payload.sub !== "string" ||
            payload.sub.trim().length === 0 ||
            typeof payload.exp !== "number" ||
            (
                payload.role !== "ADMIN" &&
                payload.role !== "USER"
            )
        ) {
            next(new AppError(
                401,
                "Invalid token claims"
            ));
            return;
        }

        try {
            const user = users.findById(payload.sub);

            if (!user || user.role !== payload.role) {
                next(new AppError(
                    401,
                    "Invalid account or token claims"
                ));
                return;
            }

            req.user = {
                id: user.id,
                role: user.role
            };

            next();
        } catch (error) {
            next(error);
        }
    };
}

export function requireAdmin(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    if (!req.user) {
        next(new AppError(
            401,
            "Authentication required"
        ));
        return;
    }

    if (req.user.role !== "ADMIN") {
        next(new AppError(
            403,
            "Admin access required"
        ));
        return;
    }

    next();
}
