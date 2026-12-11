import express, { Express } from "express";
import Database from "better-sqlite3";

import { UserRepository } from "./repositories/user.repository";
import { EventRepository } from "./repositories/event.repository";
import { BookingRepository } from "./repositories/booking.repository";

import { AuthService } from "./services/auth.service";
import { EventService } from "./services/event.service";
import { BookingService } from "./services/booking.service";

import { createAuthRouter } from "./routes/auth.routes";
import { createEventRouter } from "./routes/event.routes";
import { createBookingRouter } from "./routes/booking.routes";

import { errorHandler } from "./middleware/error.middleware";

export function createApp(
    db: Database.Database,
    jwtSecret: string
): Express {
    if (!jwtSecret) {
        throw new Error("JWT secret is required");
    }

    const app = express();

    app.disable("x-powered-by");

    app.use(express.json({
        limit: "100kb"
    }));

    const users = new UserRepository(db);
    const events = new EventRepository(db);
    const bookings = new BookingRepository(db);

    const authService = new AuthService(
        users,
        jwtSecret
    );

    const eventService = new EventService(events);

    const bookingService = new BookingService(
        db,
        bookings,
        events
    );

    app.get("/health", (req, res) => {
        res.status(200).json({
            status: "ok"
        });
    });

    app.use(
        "/api/auth",
        createAuthRouter(authService)
    );

    app.use(
        "/api/events",
        createEventRouter(
            eventService,
            jwtSecret,
            users,
            bookingService
        )
    );

    app.use(
        "/api/bookings",
        createBookingRouter(
            bookingService,
            jwtSecret,
            users
        )
    );

    app.use((req, res) => {
        res.status(404).json({
            error: "Route not found"
        });
    });

    app.use(errorHandler);

    return app;
}
