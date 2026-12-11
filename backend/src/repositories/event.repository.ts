import Database from "better-sqlite3";
import { randomUUID } from "node:crypto";

import {
    Event,
    CreateEventInput,
    UpdateEventInput,
    EventFilters
} from "../models/event.model";

import { AppError } from "../utils/app-error";

export class EventRepository {
    constructor(
        private readonly db: Database.Database
    ) {}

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
        const now = new Date().toISOString();

        const event: Event = {
            id: randomUUID(),
            code: input.code,
            name: input.name,
            venue: input.venue,
            category: input.category,
            startsAt: input.startsAt,
            price: input.price,
            availableSeats: input.availableSeats,
            createdAt: now,
            updatedAt: now
        };

        this.db.prepare(`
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
        `).run(event);

        return event;
    }

    findById(id: string): Event | undefined {
        return this.db.prepare(`
            SELECT ${this.selectFields}
            FROM events
            WHERE id = ?
        `).get(id) as Event | undefined;
    }

    findByCode(code: string): Event | undefined {
        return this.db.prepare(`
            SELECT ${this.selectFields}
            FROM events
            WHERE code = ?
        `).get(code) as Event | undefined;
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
            conditions.push("category = ? COLLATE NOCASE");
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

        for (
            const key of Object.keys(columns) as
            Array<keyof UpdateEventInput>
        ) {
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

        const result = this.db.prepare(`
            UPDATE events
            SET ${fields.join(", ")}
            WHERE id = ?
        `).run(...params);

        if (result.changes === 0) {
            return undefined;
        }

        return this.findById(id);
    }

    delete(id: string): boolean {
        const transaction = this.db.transaction(() => {
            const booking = this.db.prepare(`
                SELECT id
                FROM bookings
                WHERE event_id = ?
                LIMIT 1
            `).get(id);

            if (booking) {
                throw new AppError(
                    409,
                    "Cannot delete an event with booking history"
                );
            }

            const result = this.db.prepare(`
                DELETE FROM events
                WHERE id = ?
            `).run(id);

            return result.changes === 1;
        });

        return transaction.immediate();
    }

    addSeats(
        id: string,
        count: number
    ): Event | undefined {
        if (
            !Number.isSafeInteger(count) ||
            count < 1
        ) {
            return undefined;
        }

        const transaction = this.db.transaction(() => {
            const event = this.findById(id);

            if (!event) {
                return undefined;
            }

            const result = this.db.prepare(`
                SELECT COALESCE(SUM(ticket_count), 0)
                    AS bookedSeats
                FROM bookings
                WHERE event_id = ?
                AND status = 'CONFIRMED'
            `).get(id) as { bookedSeats: number };

            const maximumAdditionalSeats =
                Number.MAX_SAFE_INTEGER -
                event.availableSeats -
                result.bookedSeats;

            if (count > maximumAdditionalSeats) {
                return undefined;
            }

            const updated = this.db.prepare(`
                UPDATE events
                SET available_seats = available_seats + ?,
                    updated_at = ?
                WHERE id = ?
            `).run(
                count,
                new Date().toISOString(),
                id
            );

            if (updated.changes !== 1) {
                return undefined;
            }

            return this.findById(id);
        });

        return transaction.immediate();
    }
}
