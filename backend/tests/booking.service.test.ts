import { beforeEach, afterEach, describe, it, expect } from "vitest";
import Database from "better-sqlite3";

import { createDatabase } from "../src/config/database";
import { BookingRepository } from "../src/repositories/booking.repository";
import { EventRepository } from "../src/repositories/event.repository";
import { UserRepository } from "../src/repositories/user.repository";
import { BookingService } from "../src/services/booking.service";
import { AppError } from "../src/utils/app-error";

describe("Booking Service", () => {
    let db: Database.Database;
    let service: BookingService;
    let events: EventRepository;
    let bookings: BookingRepository;
    let userId: string;
    let otherUserId: string;
    let eventId: string;
    let now: Date;

    beforeEach(() => {
        db = createDatabase(":memory:");

        events = new EventRepository(db);
        bookings = new BookingRepository(db);

        const users = new UserRepository(db);

        userId = users.create({
            name: "First User",
            email: "first@example.com",
            passwordHash: "test-hash",
            role: "USER"
        }).id;

        otherUserId = users.create({
            name: "Second User",
            email: "second@example.com",
            passwordHash: "test-hash",
            role: "USER"
        }).id;

        eventId = events.create({
            code: "TECH101",
            name: "Tech Conference",
            venue: "Delhi",
            category: "Technology",
            startsAt: "2099-06-15T10:00:00.000Z",
            price: 50000,
            availableSeats: 10
        }).id;

        now = new Date("2099-06-14T10:00:00.000Z");

        service = new BookingService(
            db,
            bookings,
            events,
            () => now
        );
    });

    afterEach(() => {
        db.close();
    });

    function seats(): number {
        return events.findById(eventId)!.availableSeats;
    }

    function book(count: number = 2) {
        return service.create(userId, {
            eventId,
            ticketCount: count
        });
    }

    describe("Create booking", () => {
        it("stores every required booking field", () => {
            const booking = book(3);

            expect(booking.id).toBeDefined();
            expect(booking.userId).toBe(userId);
            expect(booking.eventId).toBe(eventId);
            expect(booking.ticketCount).toBe(3);
            expect(booking.totalPrice).toBe(150000);
            expect(booking.bookedAt).toBe(now.toISOString());
            expect(booking.status).toBe("CONFIRMED");
            expect(bookings.findById(booking.id)).toEqual(booking);
        });

        it("deducts the correct number of seats", () => {
            book(3);

            expect(seats()).toBe(7);
        });

        it("allows booking a single ticket", () => {
            expect(book(1).ticketCount).toBe(1);
            expect(seats()).toBe(9);
        });

        it("allows booking all available tickets", () => {
            book(10);

            expect(seats()).toBe(0);
        });

        it.each([
            0,
            -1,
            1.5,
            11,
            "2",
            null,
            undefined,
            NaN,
            Infinity,
            Number.MAX_SAFE_INTEGER + 1
        ])("rejects invalid quantity %s without changing seats", (count) => {
            expect(() => service.create(userId, {
                eventId,
                ticketCount: count
            })).toThrow(AppError);

            expect(seats()).toBe(10);
            expect(bookings.findByUserId(userId)).toEqual([]);
        });

        it("rejects missing event ID", () => {
            expect(() => service.create(userId, {
                ticketCount: 2
            })).toThrow(AppError);

            expect(seats()).toBe(10);
        });

        it("rejects nonexistent events", () => {
            expect(() => service.create(userId, {
                eventId: "missing",
                ticketCount: 2
            })).toThrow("Event not found");
        });

        it("rejects sold-out events", () => {
            book(10);

            expect(() => book(1)).toThrow("Not enough available seats");
            expect(seats()).toBe(0);
        });

        it("rejects past events", () => {
            now = new Date("2099-06-16T10:00:00.000Z");

            expect(() => book()).toThrow("Event has already started");
            expect(seats()).toBe(10);
        });

        it("rejects booking at the exact event start", () => {
            now = new Date("2099-06-15T10:00:00.000Z");

            expect(() => book()).toThrow("Event has already started");
            expect(seats()).toBe(10);
        });

        it("preserves the original booking price", () => {
            const booking = book(2);

            events.update(eventId, { price: 80000 });

            const stored = bookings.findById(booking.id);

            expect(stored?.totalPrice).toBe(100000);
            expect(book(1).totalPrice).toBe(80000);
        });

        it("ignores client-supplied price, status and owner", () => {
            const booking = service.create(userId, {
                eventId,
                ticketCount: 2,
                totalPrice: 1,
                status: "CANCELLED",
                userId: otherUserId
            });

            expect(booking.totalPrice).toBe(100000);
            expect(booking.status).toBe("CONFIRMED");
            expect(booking.userId).toBe(userId);
        });

        it("prevents overselling across successive bookings", () => {
            book(7);

            expect(() => service.create(otherUserId, {
                eventId,
                ticketCount: 4
            })).toThrow("Not enough available seats");

            expect(seats()).toBe(3);
        });

        it("rejects unsafe total prices without changing seats", () => {
            events.update(eventId, {
                price: Number.MAX_SAFE_INTEGER
            });

            expect(() => book(2)).toThrow("Total price is out of range");
            expect(seats()).toBe(10);
        });

        it("rolls back seat deduction when booking insertion fails", () => {
            db.exec(`
                CREATE TRIGGER fail_booking_insert
                BEFORE INSERT ON bookings
                BEGIN
                    SELECT RAISE(ABORT, 'Forced insertion failure');
                END;
            `);

            expect(() => book(2)).toThrow();

            expect(seats()).toBe(10);
            expect(bookings.findByUserId(userId)).toEqual([]);
        });

        it("rolls back seat deduction for a nonexistent user", () => {
            expect(() => service.create("missing-user", {
                eventId,
                ticketCount: 2
            })).toThrow();

            expect(seats()).toBe(10);
        });
    });

    describe("Cancel booking", () => {
        it("allows the owner to cancel before the event starts", () => {
            const booking = book(3);

            const cancelled = service.cancel(userId, booking.id);

            expect(cancelled.status).toBe("CANCELLED");
            expect(cancelled.totalPrice).toBe(150000);
            expect(cancelled.bookedAt).toBe(booking.bookedAt);
            expect(seats()).toBe(10);
        });

        it("restores the correct number of seats", () => {
            const first = book(3);
            book(2);

            expect(seats()).toBe(5);

            service.cancel(userId, first.id);

            expect(seats()).toBe(8);
        });

        it("rejects cancellation by another user", () => {
            const booking = book();

            expect(() => service.cancel(otherUserId, booking.id))
                .toThrow("You do not own this booking");

            expect(seats()).toBe(8);
            expect(bookings.findById(booking.id)?.status)
                .toBe("CONFIRMED");
        });

        it("rejects repeated cancellation", () => {
            const booking = book();

            service.cancel(userId, booking.id);

            expect(() => service.cancel(userId, booking.id))
                .toThrow("Booking already cancelled");

            expect(seats()).toBe(10);
        });

        it("rejects cancellation after the event starts", () => {
            const booking = book();

            now = new Date("2099-06-16T10:00:00.000Z");

            expect(() => service.cancel(userId, booking.id))
                .toThrow("Event has already started");

            expect(seats()).toBe(8);
            expect(bookings.findById(booking.id)?.status)
                .toBe("CONFIRMED");
        });

        it("rejects cancellation at the exact event start", () => {
            const booking = book();

            now = new Date("2099-06-15T10:00:00.000Z");

            expect(() => service.cancel(userId, booking.id))
                .toThrow("Event has already started");

            expect(seats()).toBe(8);
        });

        it("rejects nonexistent bookings", () => {
            expect(() => service.cancel(userId, "missing"))
                .toThrow("Booking not found");

            expect(seats()).toBe(10);
        });

        it("rolls back cancellation when seat restoration fails", () => {
            const booking = book();

            db.exec(`
                CREATE TRIGGER fail_seat_restore
                BEFORE UPDATE OF available_seats ON events
                WHEN NEW.available_seats > OLD.available_seats
                BEGIN
                    SELECT RAISE(ABORT, 'Forced restoration failure');
                END;
            `);

            expect(() => service.cancel(userId, booking.id))
                .toThrow();

            expect(seats()).toBe(8);
            expect(bookings.findById(booking.id)?.status)
                .toBe("CONFIRMED");
        });

        it("preserves added seats when restoring a booking", () => {
            const booking = book(3);

            events.addSeats(eventId, 5);
            service.cancel(userId, booking.id);

            expect(seats()).toBe(15);
        });
    });

    describe("Booking history", () => {
        it("returns only the authenticated user's bookings", () => {
            book(2);

            service.create(otherUserId, {
                eventId,
                ticketCount: 1
            });

            const result = service.list(userId);

            expect(result).toHaveLength(1);
            expect(result[0].userId).toBe(userId);
        });

        it("returns an empty array for a user without bookings", () => {
            expect(service.list(otherUserId)).toEqual([]);
        });

        it("includes confirmed and cancelled bookings", () => {
            const first = book(2);

            book(3);
            service.cancel(userId, first.id);

            const result = service.list(userId);

            expect(result).toHaveLength(2);
            expect(result.map(b => b.status).sort())
                .toEqual(["CANCELLED", "CONFIRMED"]);
        });
    });
});
