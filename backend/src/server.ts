import "dotenv/config";

import { createDatabase } from "./config/database";
import { createApp } from "./app";

const port = Number(process.env.PORT ?? 3000);
const databasePath =
    process.env.DATABASE_PATH ?? "./database.sqlite";

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error(
        "JWT_SECRET must contain at least 32 characters"
    );
}

if (
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
) {
    throw new Error("Invalid PORT");
}

const db = createDatabase(databasePath);
const app = createApp(db, jwtSecret);

const server = app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});

server.on("error", (error) => {
    console.error(error);
    db.close();
    process.exit(1);
});

let shuttingDown = false;

function shutdown(): void {
    if (shuttingDown) {
        return;
    }

    shuttingDown = true;

    server.close(() => {
        db.close();
        process.exit(0);
    });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
