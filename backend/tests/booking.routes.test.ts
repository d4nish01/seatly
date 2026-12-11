import { beforeEach, afterEach, describe, it, expect } from "vitest";
import Database from "better-sqlite3";
import request from "supertest";
import jwt from "jsonwebtoken";
import { Express } from "express";

import { createDatabase } from "../src/config/database";
import { createApp } from "../src/app";
import { EventRepository } from "../src/repositories/event.repository";
import { UserRepository } from "../src/repositories/user.repository";

describe("Booking API", () => {
    let db: Database.Database;
    let app: Express;
    let events: EventRepository;
    let eventId: string;
    let userId: string;
    let userToken: string;
    let otherToken: string;
    let adminToken: string;

    const secret = "test-secret-for-booking-routes";

    beforeEach(() => {
        db = createDatabase(":memory:");

        app = createApp(db, secret);
        events = new EventRepository(db);

        const users = new UserRepository(db);

        function createUser(
            email: string,
            role: "ADMIN" | "USER"
        ) {
            const user = users.create({
                name: email,
                email,
                passwordHash: "test-hash",
                role
            });

            const token = jwt.sign({
                sub: user.id,
                role
            }, secret, { expiresIn: "1h" });

            return { user, token };
        }

        const first = createUser("first@example.com", "USER");

        userId = first.user.id;
        userToken = first.token;
        otherToken = createUser("second@example.com", "USER").token;
        adminToken = createUser("admin@example.com", "ADMIN").token;

        eventId = events.create({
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

    function book(token = userToken, count: unknown = 2) {
        return request(app)
            .post("/api/bookings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                eventId,
                ticketCount: count
            });
    }

    function cancel(id: string, token = userToken) {
        return request(app)
            .post(`/api/bookings/${id}/cancel`)
            .set("Authorization", `Bearer ${token}`);
    }

    function seats() {
        return events.findById(eventId)!.availableSeats;
    }

    it("books at the required event path and lists only my bookings", async () => {
        const auth = `Bearer ${userToken}`;
        const route = `/api/events/${eventId}/book`;
        expect((await request(app).post(route).send({ tickets: 1 })).status).toBe(401);
        const invalid = await request(app).post(route).set("Authorization", auth).send({ tickets: 1.5 });
        expect(invalid.status).toBe(400);
        expect(seats()).toBe(10);
        const created = await request(app).post(route).set("Authorization", auth).send({ tickets: 2 });
        expect(created.status).toBe(201);
        expect(seats()).toBe(8);
        const mine = await request(app).get("/api/bookings/me").set("Authorization", auth);
        expect(mine.body).toHaveLength(1);
        expect(mine.body[0].id).toBe(created.body.id);
        const other = await request(app).get("/api/bookings/me").set("Authorization", `Bearer ${otherToken}`);
        expect(other.body).toEqual([]);
    });

    it("creates a booking with HTTP 201", async () => {
        const res = await book();

        expect(res.status).toBe(201);
        expect(res.body.userId).toBe(userId);
        expect(res.body.totalPrice).toBe(100000);
        expect(res.body.status).toBe("CONFIRMED");
        expect(seats()).toBe(8);
    });

    it.each([0, -1, 1.5, "2", null])(
        "rejects invalid quantity %s",
        async (count) => {
            const res = await book(userToken, count);

            expect(res.status).toBe(400);
            expect(seats()).toBe(10);
        }
    );

    it("rejects insufficient seats with HTTP 409", async () => {
        const res = await book(userToken, 11);

        expect(res.status).toBe(409);
        expect(seats()).toBe(10);
    });

    it("rejects booking a past event", async () => {
        events.update(eventId, {
            startsAt: "2000-01-01T00:00:00.000Z"
        });

        const res = await book();

        expect(res.status).toBe(409);
        expect(seats()).toBe(10);
    });

    it("rejects a nonexistent event", async () => {
        const res = await request(app)
            .post("/api/bookings")
            .set("Authorization", `Bearer ${userToken}`)
            .send({
                eventId: "missing",
                ticketCount: 2
            });

        expect(res.status).toBe(404);
    });

    it("does not oversell during overlapping HTTP requests", async () => {
        const results = await Promise.all([
            book(userToken, 7),
            book(otherToken, 7)
        ]);

        expect(results.map(r => r.status).sort())
            .toEqual([201, 409]);

        expect(seats()).toBe(3);
    });

    it("allows the owner to cancel", async () => {
        const booking = await book();

        expect(booking.status).toBe(201);

        const res = await cancel(booking.body.id);

        expect(res.status).toBe(200);
        expect(res.body.status).toBe("CANCELLED");
        expect(seats()).toBe(10);
    });

    it("rejects cancellation by another user", async () => {
        const booking = await book();

        const res = await cancel(booking.body.id, otherToken);

        expect(res.status).toBe(403);
        expect(seats()).toBe(8);
    });

    it("does not allow an admin to cancel another user's booking", async () => {
        const booking = await book();

        const res = await cancel(booking.body.id, adminToken);

        expect(res.status).toBe(403);
        expect(seats()).toBe(8);
    });

    it("rejects repeat cancellation with HTTP 409", async () => {
        const booking = await book();

        expect((await cancel(booking.body.id)).status).toBe(200);
        expect((await cancel(booking.body.id)).status).toBe(409);
        expect(seats()).toBe(10);
    });

    it("restores seats only once during overlapping cancellations", async () => {
        const booking = await book();

        const results = await Promise.all([
            cancel(booking.body.id),
            cancel(booking.body.id)
        ]);

        expect(results.map(r => r.status).sort())
            .toEqual([200, 409]);

        expect(seats()).toBe(10);
    });

    it("rejects cancellation after the event starts", async () => {
        const booking = await book();

        events.update(eventId, {
            startsAt: "2000-01-01T00:00:00.000Z"
        });

        const res = await cancel(booking.body.id);

        expect(res.status).toBe(409);
        expect(seats()).toBe(8);
    });

    it("returns 404 when cancelling a nonexistent booking", async () => {
        const res = await cancel("missing");

        expect(res.status).toBe(404);
    });

    it("lists only the authenticated user's bookings", async () => {
        await book();
        await book(otherToken);

        const res = await request(app)
            .get("/api/bookings")
            .set("Authorization", `Bearer ${userToken}`);

        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(1);
        expect(res.body[0].userId).toBe(userId);
    });

    it("does not trust user ID supplied in query parameters", async () => {
        await book(otherToken);

        const res = await request(app)
            .get("/api/bookings")
            .query({ userId: "another-user" })
            .set("Authorization", `Bearer ${userToken}`);

        expect(res.status).toBe(200);
        expect(res.body).toEqual([]);
    });

    it.each([
        ["post", "/api/bookings"],
        ["post", "/api/bookings/missing/cancel"],
        ["get", "/api/bookings"]
    ] as const)("protects %s %s", async (method, path) => {
        const res = await request(app)[method](path);

        expect(res.status).toBe(401);
    });

    it("rejects invalid JWTs", async () => {
        const res = await book("invalid-token");

        expect(res.status).toBe(401);
        expect(seats()).toBe(10);
    });

    it("rejects tokens for nonexistent users on booking routes", async () => {
        const token = jwt.sign({
            sub: "missing-user",
            role: "USER"
        }, secret, { expiresIn: "1h" });

        const res = await book(token);

        expect(res.status).toBe(401);
        expect(seats()).toBe(10);
    });

    it("prevents deletion of an event with booking history", async () => {
        const booking = await book();

        expect(booking.status).toBe(201);

        const res = await request(app)
            .delete(`/api/events/${eventId}`)
            .set("Authorization", `Bearer ${adminToken}`);

        expect(res.status).toBe(409);
        expect(events.findById(eventId)).toBeDefined();
    });

    it("prevents deletion even when every booking is cancelled", async () => {
        const booking = await book();

        await cancel(booking.body.id);

        const res = await request(app)
            .delete(`/api/events/${eventId}`)
            .set("Authorization", `Bearer ${adminToken}`);

        expect(res.status).toBe(409);
    });

    it("combines admin seat additions with booking and cancellation", async () => {
        const booking = await book(userToken, 3);

        const added = await request(app)
            .post(`/api/events/${eventId}/add-seats`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ seats: 5 });

        expect(added.status).toBe(200);
        expect(added.body.availableSeats).toBe(12);

        expect((await cancel(booking.body.id)).status).toBe(200);
        expect(seats()).toBe(15);
    });
});
