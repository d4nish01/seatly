import {
    Request,
    Response,
    NextFunction
} from "express";

import jwt from "jsonwebtoken";
import { AppError } from "../utils/app-error";

export interface AuthUser {
    id: string;
    role: "ADMIN" | "USER";
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
        }
    }
}

export function authenticate(secret: string) {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ): void => {
        const header = req.headers.authorization;

        if (!header) {
            next(new AppError(401, "Authentication required"));
            return;
        }

        const match = /^Bearer (\S+)$/i.exec(header);

        if (!match) {
            next(new AppError(401, "Invalid authorization header"));
            return;
        }

        try {
            const payload = jwt.verify(
                match[1],
                secret,
                { algorithms: ["HS256"] }
            );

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
                next(new AppError(401, "Invalid token claims"));
                return;
            }

            req.user = {
                id: payload.sub,
                role: payload.role
            };

            next();
        } catch {
            next(new AppError(401, "Invalid or expired token"));
        }
    };
}

export function requireAdmin(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    if (!req.user) {
        next(new AppError(401, "Authentication required"));
        return;
    }

    if (req.user.role !== "ADMIN") {
        next(new AppError(403, "Admin access required"));
        return;
    }

    next();
}
