import { beforeEach, afterEach, describe, it, expect } from "vitest";
import Database from "better-sqlite3";

import { createDatabase } from "../src/config/database";
import { EventRepository } from "../src/repositories/event.repository";
import { CreateEventInput } from "../src/models/event.model";

describe("Event Repository", () => {
    let db: Database.Database;
    let repository: EventRepository;

    const event: CreateEventInput = {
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
        repository = new EventRepository(db);
    });

    afterEach(() => {
        db.close();
    });

    it("creates and retrieves an event", () => {
        const created = repository.create(event);

        expect(created.id).toBeDefined();
        expect(repository.findById(created.id)).toEqual(created);
    });

    it("enforces unique event codes in the database", () => {
        repository.create(event);

        expect(() => repository.create(event)).toThrow();
        expect(repository.search({})).toHaveLength(1);
    });

    it("enforces case-insensitive event code uniqueness", () => {
        repository.create(event);

        expect(() => repository.create({
            ...event,
            code: "tech101"
        })).toThrow();
    });

    it("rejects a duplicate code during update", () => {
        const first = repository.create(event);

        const second = repository.create({
            ...event,
            code: "TECH102"
        });

        expect(() => repository.update(second.id, {
            code: first.code
        })).toThrow();

        expect(repository.findById(second.id)?.code)
            .toBe("TECH102");
    });

    it("updates an event", () => {
        const created = repository.create(event);

        const updated = repository.update(created.id, {
            name: "Updated Conference",
            price: 60000
        });

        expect(updated?.name).toBe("Updated Conference");
        expect(updated?.price).toBe(60000);
    });

    it("returns undefined for nonexistent events", () => {
        expect(repository.findById("missing")).toBeUndefined();
    });

    it("deletes an existing event", () => {
        const created = repository.create(event);

        expect(repository.delete(created.id)).toBe(true);
        expect(repository.findById(created.id)).toBeUndefined();
    });

    it("returns false when deleting a nonexistent event", () => {
        expect(repository.delete("missing")).toBe(false);
    });

    it("adds seats without replacing existing seats", () => {
        const created = repository.create(event);

        const updated = repository.addSeats(created.id, 20);

        expect(updated?.availableSeats).toBe(120);
    });

    it("rejects negative initial seats at database level", () => {
        expect(() => repository.create({
            ...event,
            availableSeats: -1
        })).toThrow();
    });

    it("rejects fractional seats at database level", () => {
        expect(() => repository.create({
            ...event,
            availableSeats: 2.5
        })).toThrow();
    });

    it("rejects negative prices at database level", () => {
        expect(() => repository.create({
            ...event,
            price: -100
        })).toThrow();
    });
});
