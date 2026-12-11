import Database from "better-sqlite3";
import { randomUUID } from "node:crypto";

import {
    Booking,
    InsertBookingInput
} from "../models/booking.model";

export class BookingRepository {
    constructor(
        private readonly db: Database.Database
    ) {}

    private readonly selectFields = `
        id,
        user_id AS userId,
        event_id AS eventId,
        ticket_count AS ticketCount,
        total_price AS totalPrice,
        booked_at AS bookedAt,
        status
    `;

    create(input: InsertBookingInput): Booking {
        const booking: Booking = {
            id: randomUUID(),
            userId: input.userId,
            eventId: input.eventId,
            ticketCount: input.ticketCount,
            totalPrice: input.totalPrice,
            bookedAt: input.bookedAt,
            status: "CONFIRMED"
        };

        this.db.prepare(`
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

        return booking;
    }

    findById(id: string): Booking | undefined {
        return this.db.prepare(`
            SELECT ${this.selectFields}
            FROM bookings
            WHERE id = ?
        `).get(id) as Booking | undefined;
    }

    findByUserId(userId: string): Booking[] {
        return this.db.prepare(`
            SELECT ${this.selectFields}
            FROM bookings
            WHERE user_id = ?
            ORDER BY booked_at DESC, id DESC
        `).all(userId) as Booking[];
    }

    markCancelled(
        id: string,
        userId: string
    ): boolean {
        const result = this.db.prepare(`
            UPDATE bookings
            SET status = 'CANCELLED'
            WHERE id = ?
            AND user_id = ?
            AND status = 'CONFIRMED'
        `).run(id, userId);

        return result.changes === 1;
    }

    deductSeats(
        eventId: string,
        count: number,
        now: string
    ): boolean {
        const result = this.db.prepare(`
            UPDATE events
            SET available_seats = available_seats - ?,
                updated_at = ?
            WHERE id = ?
            AND available_seats >= ?
            AND starts_at > ?
            AND ? > 0
        `).run(
            count,
            now,
            eventId,
            count,
            now,
            count
        );

        return result.changes === 1;
    }

    restoreSeats(
        eventId: string,
        count: number,
        now: string
    ): boolean {
        const result = this.db.prepare(`
            UPDATE events
            SET available_seats = available_seats + ?,
                updated_at = ?
            WHERE id = ?
            AND available_seats <= 9007199254740991 - ?
            AND ? > 0
            AND starts_at > ?
        `).run(
            count,
            now,
            eventId,
            count,
            count,
            now
        );

        return result.changes === 1;
    }
}
