import "dotenv/config";

import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

import { createDatabase } from "../config/database";
import { UserRepository } from "../repositories/user.repository";
import { AuthService } from "../services/auth.service";

async function main(): Promise<void> {
    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) {
        throw new Error(
            "JWT_SECRET must contain at least 32 characters"
        );
    }

    const db = createDatabase(
        process.env.DATABASE_PATH ?? "./database.sqlite"
    );

    const terminal = createInterface({
        input: stdin,
        output: stdout
    });

    try {
        const name = await terminal.question("Admin name: ");
        const email = await terminal.question("Admin email: ");

        const password = process.env.ADMIN_PASSWORD;

        if (!password) {
            throw new Error(
                "ADMIN_PASSWORD environment variable is required"
            );
        }

        const users = new UserRepository(db);
        const service = new AuthService(users, secret);

        const admin = await service.createAdmin({
            name,
            email,
            password
        });

        console.log("Admin account created successfully");

        console.log({
            id: admin.id,
            name: admin.name,
            email: admin.email,
            role: admin.role
        });
    } finally {
        terminal.close();
        db.close();
    }
}

main().catch((error: unknown) => {
    console.error(
        error instanceof Error
            ? error.message
            : "Unable to create admin"
    );

    process.exitCode = 1;
});
