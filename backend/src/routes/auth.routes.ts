import {
    Router,
    Request,
    Response,
    NextFunction
} from "express";

import { AuthService } from "../services/auth.service";

export function createAuthRouter(
    service: AuthService
): Router {
    const router = Router();

    router.post(
        "/register",
        async (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                const user = await service.register(req.body);

                res.status(201).json(user);
            } catch (error) {
                next(error);
            }
        }
    );

    router.post(
        "/login",
        async (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                const result = await service.login(req.body);

                res.status(200).json(result);
            } catch (error) {
                next(error);
            }
        }
    );

    return router;
}
