import {
    Router,
    Request,
    Response,
    NextFunction
} from "express";

import { BookingService } from "../services/booking.service";
import { EventService } from "../services/event.service";
import { UserRepository } from "../repositories/user.repository";
import {
    authenticate,
    requireAdmin
} from "../middleware/auth.middleware";
import { AppError } from "../utils/app-error";

function parsePrice(value: unknown, field: string): number {
    if (typeof value !== "string" || !/^\d+$/.test(value)) {
        throw new AppError(
            400,
            `${field} must be a non-negative whole number`
        );
    }

    const price = Number(value);

    if (!Number.isSafeInteger(price)) {
        throw new AppError(400, `${field} is out of range`);
    }

    return price;
}

export function createEventRouter(
    service: EventService,
    jwtSecret: string,
    users: UserRepository,
    bookingService: BookingService
): Router {
    const router = Router();

    router.use(authenticate(jwtSecret, users));

    router.get("/", (req, res, next) => {
        try {
            res.status(200).json(service.search({ dateFrom: new Date(Date.now() + 1).toISOString() }));
        } catch (error) {
            next(error);
        }
    });

    router.get("/search", (req, res, next) => {
        try {
            const filters: Record<string, unknown> = {};

            const fields = [
                "name",
                "venue",
                "category",
                "dateFrom",
                "dateTo"
            ];

            for (const field of fields) {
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

            res.status(200).json(service.search(filters));
        } catch (error) {
            next(error);
        }
    });

    router.get("/:id", (req, res, next) => {
        try {
            res.status(200).json(
                service.getById(req.params.id)
            );
        } catch (error) {
            next(error);
        }
    });

    router.post("/", requireAdmin, (req, res, next) => {
        try {
            res.status(201).json(service.create(req.body));
        } catch (error) {
            next(error);
        }
    });

    router.put("/:id", requireAdmin, (req, res, next) => {
        try {
            res.status(200).json(
                service.update(req.params.id, req.body)
            );
        } catch (error) {
            next(error);
        }
    });

    router.delete("/:id", requireAdmin, (req, res, next) => {
        try {
            service.delete(req.params.id);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    });

    router.post("/:id/book", (req, res, next) => {
        try {
            if (!req.user) throw new AppError(401, "Authentication required");
            res.status(201).json(bookingService.create(req.user.id, {
                eventId: req.params.id,
                ticketCount: req.body?.tickets
            }));
        } catch (error) {
            next(error);
        }
    });

    router.post(
        "/:id/add-seats",
        requireAdmin,
        (req: Request, res: Response, next: NextFunction) => {
            try {
                const event = service.addSeats(
                    req.params.id,
                    req.body?.seats
                );

                res.status(200).json(event);
            } catch (error) {
                next(error);
            }
        }
    );

    return router;
}
