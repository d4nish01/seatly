import {
    beforeEach,
    afterEach,
    describe,
    it,
    expect
} from "vitest";

import Database from "better-sqlite3";
import request from "supertest";
import jwt from "jsonwebtoken";

import { createDatabase } from "../src/config/database";
import { createApp } from "../src/app";
import { UserRepository } from "../src/repositories/user.repository";
import { EventRepository } from "../src/repositories/event.repository";

describe("Security and inventory regression tests", () => {
    let db: Database.Database;

    const secret = "security-regression-test-secret";

    const event = {
        code: "TECH101",
        name: "Tech Conference",
        venue: "Delhi",
        category: "Technology",
        startsAt: "2099-06-15T10:00:00.000Z",
        price: 100,
        availableSeats: 10
    };

    beforeEach(() => {
        db = createDatabase(":memory:");
    });

    afterEach(() => {
        db.close();
    });

    function createUser(
        role: "ADMIN" | "USER",
        email: string
    ) {
        return new UserRepository(db).create({
            name: "Test Account",
            email,
            passwordHash: "test-hash",
            role
        });
    }

    function token(
        id: string,
        role: "ADMIN" | "USER"
    ) {
        return jwt.sign(
            { sub: id, role },
            secret,
            { expiresIn: "1h" }
        );
    }

    it("rejects admin tokens for nonexistent accounts", async () => {
        const res = await request(createApp(db, secret))
            .post("/api/events")
            .set(
                "Authorization",
                `Bearer ${token("missing", "ADMIN")}`
            )
            .send(event);

        expect(res.status).toBe(401);
    });

    it("rejects stale admin tokens after role changes", async () => {
        const admin = createUser(
            "ADMIN",
            "admin@example.com"
        );

        const adminToken = token(admin.id, "ADMIN");

        db.prepare(`
            UPDATE users SET role = 'USER' WHERE id = ?
        `).run(admin.id);

        const res = await request(createApp(db, secret))
            .post("/api/events")
            .set("Authorization", `Bearer ${adminToken}`)
            .send(event);

        expect(res.status).toBe(401);
    });

    it("rejects JWTs without expiration", async () => {
        const admin = createUser(
            "ADMIN",
            "admin@example.com"
        );

        const adminToken = jwt.sign(
            { sub: admin.id, role: "ADMIN" },
            secret
        );

        const res = await request(createApp(db, secret))
            .post("/api/events")
            .set("Authorization", `Bearer ${adminToken}`)
            .send(event);

        expect(res.status).toBe(401);
    });

    it("adds integer seats successfully", () => {
        const repository = new EventRepository(db);
        const created = repository.create(event);

        const updated = repository.addSeats(created.id, 5);

        expect(updated?.availableSeats).toBe(15);
    });

    it("rejects fractional additions at repository level", () => {
        const repository = new EventRepository(db);
        const created = repository.create(event);

        expect(repository.addSeats(created.id, 1.5))
            .toBeUndefined();

        expect(repository.findById(created.id)?.availableSeats)
            .toBe(10);
    });

    it("reserves enough numeric capacity for cancellation", async () => {
        const admin = createUser(
            "ADMIN",
            "admin@example.com"
        );

        const user = createUser(
            "USER",
            "user@example.com"
        );

        const created = new EventRepository(db).create({
            ...event,
            availableSeats: Number.MAX_SAFE_INTEGER
        });

        const app = createApp(db, secret);

        const userToken = token(user.id, "USER");
        const adminToken = token(admin.id, "ADMIN");

        const booked = await request(app)
            .post("/api/bookings")
            .set("Authorization", `Bearer ${userToken}`)
            .send({
                eventId: created.id,
                ticketCount: 2
            });

        expect(booked.status).toBe(201);

        const added = await request(app)
            .post(`/api/events/${created.id}/add-seats`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ seats: 1 });

        expect(added.status).toBe(400);

        const cancelled = await request(app)
            .post(`/api/bookings/${booked.body.id}/cancel`)
            .set("Authorization", `Bearer ${userToken}`);

        expect(cancelled.status).toBe(200);

        expect(
            new EventRepository(db)
                .findById(created.id)?.availableSeats
        ).toBe(Number.MAX_SAFE_INTEGER);
    });
});
