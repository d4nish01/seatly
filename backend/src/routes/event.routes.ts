import {
    Router,
    Request,
    Response,
    NextFunction
} from "express";

import { EventService } from "../services/event.service";
import { UserRepository } from "../repositories/user.repository";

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

    const price = Number(value);

    if (!Number.isSafeInteger(price)) {
        throw new AppError(
            400,
            `${field} is out of range`
        );
    }

    return price;
}

export function createEventRouter(
    service: EventService,
    jwtSecret: string,
    users: UserRepository
): Router {
    const router = Router();

    const auth = authenticate(jwtSecret, users);

    router.get(
        "/",
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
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
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                res.status(200).json(
                    service.getById(req.params.id)
                );
            } catch (error) {
                next(error);
            }
        }
    );

    router.post(
        "/",
        auth,
        requireAdmin,
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                res.status(201).json(
                    service.create(req.body)
                );
            } catch (error) {
                next(error);
            }
        }
    );

    router.patch(
        "/:id",
        auth,
        requireAdmin,
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                res.status(200).json(
                    service.update(req.params.id, req.body)
                );
            } catch (error) {
                next(error);
            }
        }
    );

    router.delete(
        "/:id",
        auth,
        requireAdmin,
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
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
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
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
