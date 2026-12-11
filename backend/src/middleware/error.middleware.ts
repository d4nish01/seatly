import {
    Request,
    Response,
    NextFunction
} from "express";

import { AppError } from "../utils/app-error";

export function errorHandler(
    error: unknown,
    req: Request,
    res: Response,
    next: NextFunction
): void {
    if (res.headersSent) {
        next(error);
        return;
    }

    if (error instanceof AppError) {
        res.status(error.statusCode).json({
            error: error.message
        });

        return;
    }

    if (
        error instanceof SyntaxError &&
        "status" in error &&
        error.status === 400
    ) {
        res.status(400).json({
            error: "Invalid JSON body"
        });

        return;
    }

    if (
        typeof error === "object" &&
        error !== null &&
        "type" in error &&
        error.type === "entity.too.large"
    ) {
        res.status(413).json({
            error: "Request body too large"
        });

        return;
    }

    console.error(error);

    res.status(500).json({
        error: "Internal server error"
    });
}
