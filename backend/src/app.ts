import express, { Express } from "express";
import Database from "better-sqlite3";

import { EventRepository } from "./repositories/event.repository";
import { EventService } from "./services/event.service";
import { createEventRouter } from "./routes/event.routes";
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

    const repository = new EventRepository(db);
    const service = new EventService(repository);

    app.get("/health", (req, res) => {
        res.status(200).json({
            status: "ok"
        });
    });

    app.use(
        "/api/events",
        createEventRouter(service, jwtSecret)
    );

    app.use((req, res) => {
        res.status(404).json({
            error: "Route not found"
        });
    });

    app.use(errorHandler);

    return app;
}
