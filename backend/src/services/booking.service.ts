import Database from "better-sqlite3";

import {
    Booking,
    CreateBookingInput
} from "../models/booking.model";

import { BookingRepository } from "../repositories/booking.repository";
import { EventRepository } from "../repositories/event.repository";
import { AppError } from "../utils/app-error";

export class BookingService {
    constructor(
        private readonly db: Database.Database,
        private readonly bookings: BookingRepository,
        private readonly events: EventRepository,
        private readonly clock: () => Date = () => new Date()
    ) {}

    private validateInput(
        input: unknown
    ): CreateBookingInput {
        if (
            typeof input !== "object" ||
            input === null ||
            Array.isArray(input)
        ) {
            throw new AppError(400, "Invalid request body");
        }

        const data = input as Record<string, unknown>;

        if (
            typeof data.eventId !== "string" ||
            data.eventId.trim().length === 0
        ) {
            throw new AppError(400, "Event ID is required");
        }

        if (
            typeof data.ticketCount !== "number" ||
            !Number.isSafeInteger(data.ticketCount) ||
            data.ticketCount < 1
        ) {
            throw new AppError(
                400,
                "Ticket count must be a positive whole number"
            );
        }

        return {
            eventId: data.eventId.trim(),
            ticketCount: data.ticketCount
        };
    }

    create(userId: string, input: unknown): Booking {
        const data = this.validateInput(input);

        const transaction = this.db.transaction(() => {
            const now = this.clock().toISOString();

            const event = this.events.findById(data.eventId);

            if (!event) {
                throw new AppError(404, "Event not found");
            }

            if (event.startsAt <= now) {
                throw new AppError(
                    409,
                    "Event has already started"
                );
            }

            if (data.ticketCount > event.availableSeats) {
                throw new AppError(
                    409,
                    "Not enough available seats"
                );
            }

            const totalPrice =
                event.price * data.ticketCount;

            if (!Number.isSafeInteger(totalPrice)) {
                throw new AppError(
                    400,
                    "Total price is out of range"
                );
            }

            const deducted = this.bookings.deductSeats(
                event.id,
                data.ticketCount,
                now
            );

            if (!deducted) {
                throw new AppError(
                    409,
                    "Not enough available seats"
                );
            }

            return this.bookings.create({
                userId,
                eventId: event.id,
                ticketCount: data.ticketCount,
                totalPrice,
                bookedAt: now
            });
        });

        return transaction.immediate();
    }

    cancel(userId: string, bookingId: string): Booking {
        const transaction = this.db.transaction(() => {
            const now = this.clock().toISOString();

            const booking = this.bookings.findById(bookingId);

            if (!booking) {
                throw new AppError(404, "Booking not found");
            }

            if (booking.userId !== userId) {
                throw new AppError(
                    403,
                    "You do not own this booking"
                );
            }

            if (booking.status === "CANCELLED") {
                throw new AppError(
                    409,
                    "Booking already cancelled"
                );
            }

            const event = this.events.findById(booking.eventId);

            if (!event) {
                throw new AppError(404, "Event not found");
            }

            if (event.startsAt <= now) {
                throw new AppError(
                    409,
                    "Event has already started"
                );
            }

            const cancelled = this.bookings.markCancelled(
                booking.id,
                userId
            );

            if (!cancelled) {
                throw new AppError(
                    409,
                    "Booking already cancelled"
                );
            }

            const restored = this.bookings.restoreSeats(
                booking.eventId,
                booking.ticketCount,
                now
            );

            if (!restored) {
                throw new AppError(
                    409,
                    "Unable to restore seats"
                );
            }

            const updated = this.bookings.findById(booking.id);

            if (!updated) {
                throw new Error("Booking disappeared during cancellation");
            }

            return updated;
        });

        return transaction.immediate();
    }

    list(userId: string): Booking[] {
        return this.bookings.findByUserId(userId);
    }
}
