import { beforeEach, afterEach, describe, it, expect } from "vitest";
import Database from "better-sqlite3";

import { createDatabase } from "../src/config/database";
import { EventRepository } from "../src/repositories/event.repository";
import { EventService } from "../src/services/event.service";

describe("Event Service", () => {
    let db: Database.Database;
    let service: EventService;

    const event = {
        code: "TECH101",
        name: "Tech Conference",
        venue: "Delhi",
        category: "Technology",
        startsAt: "2099-06-15T10:00:00.000Z",
        price: 50000,
        availableSeats: 100
    };

    beforeEach(() => {
        db = createDatabase(":memory:");
        service = new EventService(new EventRepository(db));
    });

    afterEach(() => {
        db.close();
    });

    describe("Create event", () => {
        it("creates a valid event", () => {
            const created = service.create(event);

            expect(created.code).toBe(event.code);
            expect(created.availableSeats).toBe(100);
            expect(created.price).toBe(50000);
        });

        it("normalizes event codes", () => {
            const created = service.create({
                ...event,
                code: " tech101 "
            });

            expect(created.code).toBe("TECH101");
        });

        it("rejects duplicate event codes", () => {
            service.create(event);

            expect(() => service.create(event)).toThrow(
                "Event code already exists"
            );
        });

        it("rejects case-insensitive duplicate codes", () => {
            service.create(event);

            expect(() => service.create({
                ...event,
                code: "tech101"
            })).toThrow("Event code already exists");
        });

        it.each([
            ["code", ""],
            ["name", ""],
            ["venue", ""],
            ["category", ""],
            ["startsAt", "invalid-date"],
            ["startsAt", "2099-02-30T10:00:00Z"],
            ["price", -1],
            ["price", 10.5],
            ["price", "500"],
            ["availableSeats", -1],
            ["availableSeats", 1.5],
            ["availableSeats", "100"]
        ])("rejects invalid %s: %s", (field, value) => {
            expect(() => service.create({
                ...event,
                [field]: value
            })).toThrow();

            expect(service.search({})).toHaveLength(0);
        });

        it("rejects missing required fields", () => {
            expect(() => service.create({
                name: "Incomplete event"
            })).toThrow();
        });

        it("allows zero initial seats", () => {
            const created = service.create({
                ...event,
                availableSeats: 0
            });

            expect(created.availableSeats).toBe(0);
        });

        it("allows free events", () => {
            const created = service.create({
                ...event,
                price: 0
            });

            expect(created.price).toBe(0);
        });
    });

    describe("Retrieve event", () => {
        it("retrieves an existing event", () => {
            const created = service.create(event);

            expect(service.getById(created.id)).toEqual(created);
        });

        it("rejects nonexistent event identifiers", () => {
            expect(() => service.getById("missing"))
                .toThrow("Event not found");
        });
    });

    describe("Update event", () => {
        it("updates valid event fields", () => {
            const created = service.create(event);

            const updated = service.update(created.id, {
                name: "AI Conference",
                price: 70000
            });

            expect(updated.name).toBe("AI Conference");
            expect(updated.price).toBe(70000);
            expect(updated.availableSeats).toBe(100);
        });

        it("allows an event to retain its own code", () => {
            const created = service.create(event);

            const updated = service.update(created.id, {
                code: "TECH101"
            });

            expect(updated.code).toBe("TECH101");
        });

        it("rejects a code belonging to another event", () => {
            service.create(event);

            const second = service.create({
                ...event,
                code: "TECH102"
            });

            expect(() => service.update(second.id, {
                code: "TECH101"
            })).toThrow("Event code already exists");

            expect(service.getById(second.id).code)
                .toBe("TECH102");
        });

        it("rejects invalid updates without changing the event", () => {
            const created = service.create(event);

            expect(() => service.update(created.id, {
                name: "New Name",
                price: -100
            })).toThrow();

            expect(service.getById(created.id)).toEqual(created);
        });

        it("rejects direct modification of available seats", () => {
            const created = service.create(event);

            expect(() => service.update(created.id, {
                availableSeats: 200
            })).toThrow();

            expect(service.getById(created.id).availableSeats)
                .toBe(100);
        });

        it("rejects updates to nonexistent events", () => {
            expect(() => service.update("missing", {
                name: "Updated"
            })).toThrow("Event not found");
        });

        it("rejects empty updates", () => {
            const created = service.create(event);

            expect(() => service.update(created.id, {}))
                .toThrow();
        });
    });

    describe("Delete event", () => {
        it("deletes an existing event", () => {
            const created = service.create(event);

            service.delete(created.id);

            expect(() => service.getById(created.id))
                .toThrow("Event not found");
        });

        it("rejects deleting a nonexistent event", () => {
            expect(() => service.delete("missing"))
                .toThrow("Event not found");
        });
    });

    describe("Add seats", () => {
        it("increases available seats", () => {
            const created = service.create(event);

            const updated = service.addSeats(created.id, 50);

            expect(updated.availableSeats).toBe(150);
        });

        it.each([0, -5, 1.5, "10", null, undefined])(
            "rejects invalid seat count %s without modifying seats",
            (count) => {
                const created = service.create(event);

                expect(() => service.addSeats(created.id, count))
                    .toThrow();

                expect(service.getById(created.id).availableSeats)
                    .toBe(100);
            }
        );

        it("rejects seat additions to nonexistent events", () => {
            expect(() => service.addSeats("missing", 10))
                .toThrow("Event not found");
        });
    });

    describe("Search events", () => {
        beforeEach(() => {
            service.create(event);

            service.create({
                ...event,
                code: "MUSIC101",
                name: "Music Festival",
                venue: "Mumbai",
                category: "Music",
                startsAt: "2099-07-20T10:00:00.000Z",
                price: 100000
            });

            service.create({
                ...event,
                code: "AI101",
                name: "AI Technology Summit",
                venue: "Delhi",
                startsAt: "2099-08-10T10:00:00.000Z",
                price: 75000
            });
        });

        it("returns all events without filters", () => {
            expect(service.search({})).toHaveLength(3);
        });

        it("searches by partial name", () => {
            const results = service.search({
                name: "conference"
            });

            expect(results).toHaveLength(1);
            expect(results[0].code).toBe("TECH101");
        });

        it("searches by venue", () => {
            expect(service.search({
                venue: "Delhi"
            })).toHaveLength(2);
        });

        it("searches by case-insensitive category", () => {
            expect(service.search({
                category: "technology"
            })).toHaveLength(2);
        });

        it("searches by inclusive date range", () => {
            const results = service.search({
                dateFrom: "2099-06-01T00:00:00Z",
                dateTo: "2099-07-20T10:00:00Z"
            });

            expect(results).toHaveLength(2);
        });

        it("searches by inclusive price range", () => {
            const results = service.search({
                minPrice: 50000,
                maxPrice: 75000
            });

            expect(results).toHaveLength(2);
        });

        it("combines filters using AND", () => {
            const results = service.search({
                venue: "Delhi",
                category: "Technology",
                minPrice: 60000
            });

            expect(results).toHaveLength(1);
            expect(results[0].code).toBe("AI101");
        });

        it("returns an empty array for no matches", () => {
            expect(service.search({
                name: "Unknown Event"
            })).toEqual([]);
        });

        it("rejects reversed price ranges", () => {
            expect(() => service.search({
                minPrice: 100000,
                maxPrice: 50000
            })).toThrow();
        });

        it("rejects reversed date ranges", () => {
            expect(() => service.search({
                dateFrom: "2099-08-01T00:00:00Z",
                dateTo: "2099-06-01T00:00:00Z"
            })).toThrow();
        });

        it("rejects invalid filter values", () => {
            expect(() => service.search({
                minPrice: -1
            })).toThrow();

            expect(() => service.search({
                dateFrom: "invalid"
            })).toThrow();
        });

        it("treats SQL syntax as search text", () => {
            expect(service.search({
                name: "' OR 1=1 --"
            })).toEqual([]);

            expect(service.search({})).toHaveLength(3);
        });
    });
});
