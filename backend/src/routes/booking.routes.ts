import {
    Router,
    Request,
    Response,
    NextFunction
} from "express";

import { BookingService } from "../services/booking.service";
import { UserRepository } from "../repositories/user.repository";
import { authenticate } from "../middleware/auth.middleware";
import { AppError } from "../utils/app-error";

export function createBookingRouter(
    service: BookingService,
    jwtSecret: string,
    users: UserRepository
): Router {
    const router = Router();

    router.use(authenticate(jwtSecret, users));

    function getUserId(req: Request): string {
        if (!req.user) {
            throw new AppError(
                401,
                "Authentication required"
            );
        }

        return req.user.id;
    }

    router.post(
        "/",
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                const booking = service.create(
                    getUserId(req),
                    req.body
                );

                res.status(201).json(booking);
            } catch (error) {
                next(error);
            }
        }
    );

    router.get(
        ["/me", "/"],
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                const bookings = service.list(
                    getUserId(req)
                );

                res.status(200).json(bookings);
            } catch (error) {
                next(error);
            }
        }
    );

    router.post(
        "/:id/cancel",
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                const booking = service.cancel(
                    getUserId(req),
                    req.params.id
                );

                res.status(200).json(booking);
            } catch (error) {
                next(error);
            }
        }
    );

    return router;
}
