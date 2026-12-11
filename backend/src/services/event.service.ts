import {
    Event,
    CreateEventInput,
    UpdateEventInput,
    EventFilters
} from "../models/event.model";

import { EventRepository } from "../repositories/event.repository";
import { AppError } from "../utils/app-error";

export class EventService {
    constructor(
        private readonly repository: EventRepository
    ) {}

    private requireObject(
        input: unknown
    ): Record<string, unknown> {
        if (
            typeof input !== "object" ||
            input === null ||
            Array.isArray(input)
        ) {
            throw new AppError(400, "Invalid request body");
        }

        return input as Record<string, unknown>;
    }

    private validateString(
        value: unknown,
        field: string
    ): string {
        if (
            typeof value !== "string" ||
            value.trim().length === 0
        ) {
            throw new AppError(400, `${field} is required`);
        }

        return value.trim();
    }

    private validateInteger(
        value: unknown,
        field: string,
        min: number
    ): number {
        if (
            typeof value !== "number" ||
            !Number.isSafeInteger(value) ||
            value < min
        ) {
            throw new AppError(
                400,
                `${field} must be a whole number >= ${min}`
            );
        }

        return value;
    }

    private validateDate(
        value: unknown,
        field: string
    ): string {
        if (typeof value !== "string") {
            throw new AppError(400, `${field} is invalid`);
        }

        const pattern =
            /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/;

        const match = pattern.exec(value);

        if (!match) {
            throw new AppError(
                400,
                `${field} must be an ISO 8601 datetime with timezone`
            );
        }

        const year = Number(match[1]);
        const month = Number(match[2]);
        const day = Number(match[3]);
        const hour = Number(match[4]);
        const minute = Number(match[5]);
        const second = Number(match[6]);

        const calendarDate = new Date(0);

        calendarDate.setUTCFullYear(year, month - 1, day);
        calendarDate.setUTCHours(0, 0, 0, 0);

        if (
            calendarDate.getUTCFullYear() !== year ||
            calendarDate.getUTCMonth() !== month - 1 ||
            calendarDate.getUTCDate() !== day ||
            hour > 23 ||
            minute > 59 ||
            second > 59 ||
            !Number.isFinite(Date.parse(value))
        ) {
            throw new AppError(400, `${field} is invalid`);
        }

        const normalized = new Date(value).toISOString();

        if (!/^\d{4}-/.test(normalized)) {
            throw new AppError(400, `${field} is out of range`);
        }

        return normalized;
    }

    private handleWriteError(error: unknown): never {
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "SQLITE_CONSTRAINT_UNIQUE"
        ) {
            throw new AppError(
                409,
                "Event code already exists"
            );
        }

        throw error;
    }

    create(input: unknown): Event {
        const data = this.requireObject(input);

        const event: CreateEventInput = {
            code: this.validateString(data.code, "code")
                .toUpperCase(),

            name: this.validateString(data.name, "name"),

            venue: this.validateString(data.venue, "venue"),

            category: this.validateString(
                data.category,
                "category"
            ),

            startsAt: this.validateDate(
                data.startsAt,
                "startsAt"
            ),

            price: this.validateInteger(
                data.price,
                "price",
                0
            ),

            availableSeats: this.validateInteger(
                data.availableSeats,
                "availableSeats",
                0
            )
        };

        if (this.repository.findByCode(event.code)) {
            throw new AppError(
                409,
                "Event code already exists"
            );
        }

        try {
            return this.repository.create(event);
        } catch (error) {
            return this.handleWriteError(error);
        }
    }

    getById(id: string): Event {
        const event = this.repository.findById(id);

        if (!event) {
            throw new AppError(404, "Event not found");
        }

        return event;
    }

    update(id: string, input: unknown): Event {
        this.getById(id);

        const data = this.requireObject(input);

        const allowedFields = new Set([
            "code",
            "name",
            "venue",
            "category",
            "startsAt",
            "price"
        ]);

        for (const key of Object.keys(data)) {
            if (!allowedFields.has(key)) {
                throw new AppError(
                    400,
                    `Field ${key} cannot be updated`
                );
            }
        }

        if (Object.keys(data).length === 0) {
            throw new AppError(400, "No fields to update");
        }

        const update: UpdateEventInput = {};

        if ("code" in data) {
            update.code = this.validateString(
                data.code,
                "code"
            ).toUpperCase();

            const existing = this.repository.findByCode(
                update.code
            );

            if (existing && existing.id !== id) {
                throw new AppError(
                    409,
                    "Event code already exists"
                );
            }
        }

        if ("name" in data) {
            update.name = this.validateString(
                data.name,
                "name"
            );
        }

        if ("venue" in data) {
            update.venue = this.validateString(
                data.venue,
                "venue"
            );
        }

        if ("category" in data) {
            update.category = this.validateString(
                data.category,
                "category"
            );
        }

        if ("startsAt" in data) {
            update.startsAt = this.validateDate(
                data.startsAt,
                "startsAt"
            );
        }

        if ("price" in data) {
            update.price = this.validateInteger(
                data.price,
                "price",
                0
            );
        }

        try {
            const updated = this.repository.update(id, update);

            if (!updated) {
                throw new AppError(404, "Event not found");
            }

            return updated;
        } catch (error) {
            return this.handleWriteError(error);
        }
    }

    delete(id: string): void {
        const deleted = this.repository.delete(id);

        if (!deleted) {
            throw new AppError(404, "Event not found");
        }
    }

    addSeats(id: string, input: unknown): Event {
        const count = this.validateInteger(input, "count", 1);

        this.getById(id);

        const updated = this.repository.addSeats(id, count);

        if (!updated) {
            this.getById(id);

            throw new AppError(
                400,
                "Seat count exceeds the supported limit"
            );
        }

        return updated;
    }

    search(input: unknown): Event[] {
        const data = this.requireObject(input);
        const filters: EventFilters = {};

        if ("name" in data) {
            filters.name = this.validateString(
                data.name,
                "name"
            );
        }

        if ("venue" in data) {
            filters.venue = this.validateString(
                data.venue,
                "venue"
            );
        }

        if ("category" in data) {
            filters.category = this.validateString(
                data.category,
                "category"
            );
        }

        if ("dateFrom" in data) {
            filters.dateFrom = this.validateDate(
                data.dateFrom,
                "dateFrom"
            );
        }

        if ("dateTo" in data) {
            filters.dateTo = this.validateDate(
                data.dateTo,
                "dateTo"
            );
        }

        if ("minPrice" in data) {
            filters.minPrice = this.validateInteger(
                data.minPrice,
                "minPrice",
                0
            );
        }

        if ("maxPrice" in data) {
            filters.maxPrice = this.validateInteger(
                data.maxPrice,
                "maxPrice",
                0
            );
        }

        if (
            filters.minPrice !== undefined &&
            filters.maxPrice !== undefined &&
            filters.minPrice > filters.maxPrice
        ) {
            throw new AppError(400, "Invalid price range");
        }

        if (
            filters.dateFrom !== undefined &&
            filters.dateTo !== undefined &&
            filters.dateFrom > filters.dateTo
        ) {
            throw new AppError(400, "Invalid date range");
        }

        return this.repository.search(filters);
    }
}
