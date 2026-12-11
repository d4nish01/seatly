import Database from "better-sqlite3";
import { randomUUID } from "node:crypto";

import {
    User,
    CreateUserInput
} from "../models/user.model";

export class UserRepository {
    constructor(
        private readonly db: Database.Database
    ) {}

    private readonly selectFields = `
        id,
        name,
        email,
        password_hash AS passwordHash,
        role,
        created_at AS createdAt
    `;

    create(input: CreateUserInput): User {
        const user: User = {
            id: randomUUID(),
            name: input.name,
            email: input.email,
            passwordHash: input.passwordHash,
            role: input.role,
            createdAt: new Date().toISOString()
        };

        this.db.prepare(`
            INSERT INTO users (
                id,
                name,
                email,
                password_hash,
                role,
                created_at
            )
            VALUES (
                @id,
                @name,
                @email,
                @passwordHash,
                @role,
                @createdAt
            )
        `).run(user);

        return user;
    }

    findById(id: string): User | undefined {
        return this.db.prepare(`
            SELECT ${this.selectFields}
            FROM users
            WHERE id = ?
        `).get(id) as User | undefined;
    }

    findByEmail(email: string): User | undefined {
        return this.db.prepare(`
            SELECT ${this.selectFields}
            FROM users
            WHERE email = ?
        `).get(email) as User | undefined;
    }
}
