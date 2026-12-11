import { Router, Request, Response, NextFunction } from "express";

import { EventService } from "../services/event.service";
import {
    authenticate,
    requireAdmin
} from "../middleware/auth.middleware";

import { AppError } from "../utils/app-error";

function parsePrice(
    value: unknown,
    field: string
): number {
    if (
        typeof value !== "string" ||
        !/^\d+$/.test(value)
    ) {
        throw new AppError(
            400,
            `${field} must be a non-negative whole number`
        );
    }

    const number = Number(value);

    if (!Number.isSafeInteger(number)) {
        throw new AppError(400, `${field} is out of range`);
    }

    return number;
}

export function createEventRouter(
    service: EventService,
    jwtSecret: string
): Router {
    const router = Router();
    const auth = authenticate(jwtSecret);

    router.get(
        "/",
        (req: Request, res: Response, next: NextFunction) => {
            try {
                const filters: Record<string, unknown> = {};

                const textFields = [
                    "name",
                    "venue",
                    "category",
                    "dateFrom",
                    "dateTo"
                ];

                for (const field of textFields) {
                    if (req.query[field] !== undefined) {
                        filters[field] = req.query[field];
                    }
                }

                if (req.query.minPrice !== undefined) {
                    filters.minPrice = parsePrice(
                        req.query.minPrice,
                        "minPrice"
                    );
                }

                if (req.query.maxPrice !== undefined) {
                    filters.maxPrice = parsePrice(
                        req.query.maxPrice,
                        "maxPrice"
                    );
                }

                const events = service.search(filters);

                res.status(200).json(events);
            } catch (error) {
                next(error);
            }
        }
    );

    router.get(
        "/:id",
        (req: Request, res: Response, next: NextFunction) => {
            try {
                const event = service.getById(req.params.id);

                res.status(200).json(event);
            } catch (error) {
                next(error);
            }
        }
    );

    router.post(
        "/",
        auth,
        requireAdmin,
        (req: Request, res: Response, next: NextFunction) => {
            try {
                const event = service.create(req.body);

                res.status(201).json(event);
            } catch (error) {
                next(error);
            }
        }
    );

    router.patch(
        "/:id",
        auth,
        requireAdmin,
        (req: Request, res: Response, next: NextFunction) => {
            try {
                const event = service.update(
                    req.params.id,
                    req.body
                );

                res.status(200).json(event);
            } catch (error) {
                next(error);
            }
        }
    );

    router.delete(
        "/:id",
        auth,
        requireAdmin,
        (req: Request, res: Response, next: NextFunction) => {
            try {
                service.delete(req.params.id);

                res.status(204).send();
            } catch (error) {
                next(error);
            }
        }
    );

    router.post(
        "/:id/seats",
        auth,
        requireAdmin,
        (req: Request, res: Response, next: NextFunction) => {
            try {
                const event = service.addSeats(
                    req.params.id,
                    req.body?.count
                );

                res.status(200).json(event);
            } catch (error) {
                next(error);
            }
        }
    );

    return router;
}
