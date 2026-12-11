import Database from "better-sqlite3";
import { randomUUID } from "node:crypto";

import {
    Event,
    CreateEventInput,
    UpdateEventInput,
    EventFilters
} from "../models/event.model";

export class EventRepository {
    constructor(private readonly db: Database.Database) {}

    private readonly selectFields = `
        id,
        code,
        name,
        venue,
        category,
        starts_at AS startsAt,
        price,
        available_seats AS availableSeats,
        created_at AS createdAt,
        updated_at AS updatedAt
    `;

    create(input: CreateEventInput): Event {
        const id = randomUUID();
        const now = new Date().toISOString();

        const event: Event = {
            id,
            ...input,
            createdAt: now,
            updatedAt: now
        };

        const stmt = this.db.prepare(`
            INSERT INTO events (
                id,
                code,
                name,
                venue,
                category,
                starts_at,
                price,
                available_seats,
                created_at,
                updated_at
            )
            VALUES (
                @id,
                @code,
                @name,
                @venue,
                @category,
                @startsAt,
                @price,
                @availableSeats,
                @createdAt,
                @updatedAt
            )
        `);

        stmt.run(event);

        return event;
    }

    findById(id: string): Event | undefined {
        const stmt = this.db.prepare(`
            SELECT ${this.selectFields}
            FROM events
            WHERE id = ?
        `);

        return stmt.get(id) as Event | undefined;
    }

    findByCode(code: string): Event | undefined {
        const stmt = this.db.prepare(`
            SELECT ${this.selectFields}
            FROM events
            WHERE code = ?
        `);

        return stmt.get(code) as Event | undefined;
    }

    search(filters: EventFilters): Event[] {
        const conditions: string[] = [];
        const params: Array<string | number> = [];

        if (filters.name !== undefined) {
            conditions.push(
                "instr(lower(name), lower(?)) > 0"
            );

            params.push(filters.name);
        }

        if (filters.venue !== undefined) {
            conditions.push(
                "instr(lower(venue), lower(?)) > 0"
            );

            params.push(filters.venue);
        }

        if (filters.category !== undefined) {
            conditions.push(
                "category = ? COLLATE NOCASE"
            );

            params.push(filters.category);
        }

        if (filters.dateFrom !== undefined) {
            conditions.push("starts_at >= ?");
            params.push(filters.dateFrom);
        }

        if (filters.dateTo !== undefined) {
            conditions.push("starts_at <= ?");
            params.push(filters.dateTo);
        }

        if (filters.minPrice !== undefined) {
            conditions.push("price >= ?");
            params.push(filters.minPrice);
        }

        if (filters.maxPrice !== undefined) {
            conditions.push("price <= ?");
            params.push(filters.maxPrice);
        }

        let sql = `
            SELECT ${this.selectFields}
            FROM events
        `;

        if (conditions.length > 0) {
            sql += " WHERE " + conditions.join(" AND ");
        }

        sql += " ORDER BY starts_at ASC, id ASC";

        return this.db.prepare(sql).all(...params) as Event[];
    }

    update(
        id: string,
        input: UpdateEventInput
    ): Event | undefined {
        const fields: string[] = [];
        const params: Array<string | number> = [];

        const columns = {
            code: "code",
            name: "name",
            venue: "venue",
            category: "category",
            startsAt: "starts_at",
            price: "price"
        } as const;

        for (const key of Object.keys(columns) as
            Array<keyof UpdateEventInput>) {

            const value = input[key];

            if (value !== undefined) {
                fields.push(`${columns[key]} = ?`);
                params.push(value);
            }
        }

        if (fields.length === 0) {
            return this.findById(id);
        }

        fields.push("updated_at = ?");
        params.push(new Date().toISOString());
        params.push(id);

        const stmt = this.db.prepare(`
            UPDATE events
            SET ${fields.join(", ")}
            WHERE id = ?
        `);

        const result = stmt.run(...params);

        if (result.changes === 0) {
            return undefined;
        }

        return this.findById(id);
    }

    delete(id: string): boolean {
        const stmt = this.db.prepare(`
            DELETE FROM events
            WHERE id = ?
        `);

        const result = stmt.run(id);

        return result.changes > 0;
    }

    addSeats(
        id: string,
        count: number
    ): Event | undefined {
        const stmt = this.db.prepare(`
            UPDATE events
            SET available_seats = available_seats + ?,
                updated_at = ?
            WHERE id = ?
            AND typeof(?) = 'integer'
            AND ? > 0
            AND available_seats <= 9007199254740991 - ?
        `);

        const result = stmt.run(
            count,
            new Date().toISOString(),
            id,
            count,
            count,
            count
        );

        if (result.changes === 0) {
            return undefined;
        }

        return this.findById(id);
    }
}
