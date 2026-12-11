import { beforeEach, afterEach, describe, it, expect } from "vitest";
import Database from "better-sqlite3";

import { createDatabase } from "../src/config/database";
import { EventRepository } from "../src/repositories/event.repository";
import { UserRepository } from "../src/repositories/user.repository";

describe("Database constraints", () => {
    let db: Database.Database;
    let userId: string;
    let eventId: string;

    beforeEach(() => {
        db = createDatabase(":memory:");

        userId = new UserRepository(db).create({
            name: "Test User",
            email: "user@example.com",
            passwordHash: "test-hash",
            role: "USER"
        }).id;

        eventId = new EventRepository(db).create({
            code: "TECH101",
            name: "Tech Conference",
            venue: "Delhi",
            category: "Technology",
            startsAt: "2099-06-15T10:00:00.000Z",
            price: 50000,
            availableSeats: 10
        }).id;
    });

    afterEach(() => {
        db.close();
    });

    function insertBooking(
        changes: Record<string, unknown> = {}
    ) {
        const booking = {
            id: "booking-1",
            userId,
            eventId,
            ticketCount: 2,
            totalPrice: 100000,
            bookedAt: "2099-06-14T10:00:00.000Z",
            status: "CONFIRMED",
            ...changes
        };

        db.prepare(`
            INSERT INTO bookings (
                id,
                user_id,
                event_id,
                ticket_count,
                total_price,
                booked_at,
                status
            )
            VALUES (
                @id,
                @userId,
                @eventId,
                @ticketCount,
                @totalPrice,
                @bookedAt,
                @status
            )
        `).run(booking);
    }

    it("enables foreign key enforcement", () => {
        expect(db.pragma("foreign_keys", { simple: true }))
            .toBe(1);
    });

    it("creates all required tables", () => {
        const tables = db.prepare(`
            SELECT name
            FROM sqlite_master
            WHERE type = 'table'
        `).all() as Array<{ name: string }>;

        expect(tables.map(t => t.name))
            .toEqual(expect.arrayContaining([
                "users", "events", "bookings"
            ]));
    });

    it("accepts a valid booking", () => {
        expect(() => insertBooking()).not.toThrow();
    });

    it("rejects a booking with a nonexistent user", () => {
        expect(() => insertBooking({
            userId: "missing"
        })).toThrow();
    });

    it("rejects a booking with a nonexistent event", () => {
        expect(() => insertBooking({
            eventId: "missing"
        })).toThrow();
    });

    it.each([0, -1, 1.5])(
        "rejects invalid ticket count %s",
        (ticketCount) => {
            expect(() => insertBooking({
                ticketCount
            })).toThrow();
        }
    );

    it.each([-1, 1.5])(
        "rejects invalid total price %s",
        (totalPrice) => {
            expect(() => insertBooking({
                totalPrice
            })).toThrow();
        }
    );

    it("rejects unsupported booking status", () => {
        expect(() => insertBooking({
            status: "UNKNOWN"
        })).toThrow();
    });

    it("prevents deletion of an event referenced by a booking", () => {
        insertBooking();

        expect(() => db.prepare(`
            DELETE FROM events WHERE id = ?
        `).run(eventId)).toThrow();
    });

    it("prevents deletion of a user referenced by a booking", () => {
        insertBooking();

        expect(() => db.prepare(`
            DELETE FROM users WHERE id = ?
        `).run(userId)).toThrow();
    });

    it("rejects invalid user roles", () => {
        expect(() => db.prepare(`
            UPDATE users SET role = 'OWNER' WHERE id = ?
        `).run(userId)).toThrow();
    });

    it("enforces unique email addresses", () => {
        expect(() => new UserRepository(db).create({
            name: "Another User",
            email: "USER@EXAMPLE.COM",
            passwordHash: "another-hash",
            role: "USER"
        })).toThrow();
    });
});
