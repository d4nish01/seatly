import {
    beforeEach,
    afterEach,
    describe,
    it,
    expect
} from "vitest";

import Database from "better-sqlite3";
import { Express } from "express";
import jwt from "jsonwebtoken";
import request from "supertest";

import { createDatabase } from "../src/config/database";
import { createApp } from "../src/app";
import { UserRepository } from "../src/repositories/user.repository";

describe("Event API", () => {
    let db: Database.Database;
    let app: Express;
    let adminToken: string;
    let userToken: string;

    const secret = "test-secret-not-for-production";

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

        const users = new UserRepository(db);

        const admin = users.create({
            name: "Admin",
            email: "admin@example.com",
            passwordHash: "test-hash",
            role: "ADMIN"
        });

        const user = users.create({
            name: "User",
            email: "user@example.com",
            passwordHash: "test-hash",
            role: "USER"
        });

        adminToken = jwt.sign(
            { sub: admin.id, role: admin.role },
            secret,
            { expiresIn: "1h" }
        );

        userToken = jwt.sign(
            { sub: user.id, role: user.role },
            secret,
            { expiresIn: "1h" }
        );

        app = createApp(db, secret);
    });

    afterEach(() => {
        db.close();
    });

    function createRequest() {
        return request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${adminToken}`);
    }

    async function createEvent() {
        const res = await createRequest().send(event);

        expect(res.status).toBe(201);

        return res.body;
    }

    describe("Create event", () => {
        it("creates an event as admin", async () => {
            const created = await createEvent();

            expect(created.id).toBeDefined();
            expect(created.code).toBe("TECH101");
        });

        it("rejects duplicate codes", async () => {
            await createEvent();

            expect(
                (await createRequest().send(event)).status
            ).toBe(409);
        });

        it("rejects invalid input", async () => {
            const res = await createRequest().send({
                ...event,
                availableSeats: -10
            });

            expect(res.status).toBe(400);
        });

        it("rejects malformed JSON", async () => {
            const res = await createRequest()
                .set("Content-Type", "application/json")
                .send('{"code":');

            expect(res.status).toBe(400);
        });
    });

    describe("Search and retrieve", () => {
        it("lists events publicly", async () => {
            await createEvent();

            const res = await request(app)
                .get("/api/events");

            expect(res.status).toBe(200);
            expect(res.body).toHaveLength(1);
        });

        it("supports combined search filters", async () => {
            await createEvent();

            const res = await request(app)
                .get("/api/events")
                .query({
                    name: "tech",
                    venue: "Delhi",
                    category: "technology",
                    minPrice: 40000,
                    maxPrice: 60000,
                    dateFrom: "2099-06-01T00:00:00Z",
                    dateTo: "2099-06-30T23:59:59Z"
                });

            expect(res.status).toBe(200);
            expect(res.body).toHaveLength(1);
        });

        it("returns no results for unmatched filters", async () => {
            await createEvent();

            const res = await request(app)
                .get("/api/events")
                .query({ venue: "Mumbai" });

            expect(res.status).toBe(200);
            expect(res.body).toEqual([]);
        });

        it.each([
            "minPrice=abc",
            "minPrice=-1",
            "minPrice=1.5",
            "minPrice=10&minPrice=20",
            "minPrice=100&maxPrice=10",
            "dateFrom=invalid"
        ])("rejects invalid query %s", async (query) => {
            const res = await request(app)
                .get(`/api/events?${query}`);

            expect(res.status).toBe(400);
        });

        it("retrieves an event by ID", async () => {
            const created = await createEvent();

            const res = await request(app)
                .get(`/api/events/${created.id}`);

            expect(res.status).toBe(200);
            expect(res.body).toEqual(created);
        });

        it("returns 404 for missing events", async () => {
            const res = await request(app)
                .get("/api/events/missing");

            expect(res.status).toBe(404);
        });
    });

    describe("Update event", () => {
        it("allows admin to update an event", async () => {
            const created = await createEvent();

            const res = await request(app)
                .patch(`/api/events/${created.id}`)
                .set("Authorization", `Bearer ${adminToken}`)
                .send({
                    name: "Updated Conference"
                });

            expect(res.status).toBe(200);
            expect(res.body.name).toBe("Updated Conference");
        });

        it("rejects duplicate code updates", async () => {
            await createEvent();

            const second = await createRequest().send({
                ...event,
                code: "TECH102"
            });

            expect(second.status).toBe(201);

            const res = await request(app)
                .patch(`/api/events/${second.body.id}`)
                .set("Authorization", `Bearer ${adminToken}`)
                .send({
                    code: "TECH101"
                });

            expect(res.status).toBe(409);
        });

        it("returns 404 when updating a missing event", async () => {
            const res = await request(app)
                .patch("/api/events/missing")
                .set("Authorization", `Bearer ${adminToken}`)
                .send({
                    name: "Updated"
                });

            expect(res.status).toBe(404);
        });
    });

    describe("Delete event", () => {
        it("allows admin to delete an event", async () => {
            const created = await createEvent();

            const res = await request(app)
                .delete(`/api/events/${created.id}`)
                .set("Authorization", `Bearer ${adminToken}`);

            expect(res.status).toBe(204);

            const result = await request(app)
                .get(`/api/events/${created.id}`);

            expect(result.status).toBe(404);
        });

        it("returns 404 when deleting a missing event", async () => {
            const res = await request(app)
                .delete("/api/events/missing")
                .set("Authorization", `Bearer ${adminToken}`);

            expect(res.status).toBe(404);
        });
    });

    describe("Add seats", () => {
        it("allows admin to add seats", async () => {
            const created = await createEvent();

            const res = await request(app)
                .post(`/api/events/${created.id}/seats`)
                .set("Authorization", `Bearer ${adminToken}`)
                .send({ count: 50 });

            expect(res.status).toBe(200);
            expect(res.body.availableSeats).toBe(150);
        });

        it.each([0, -1, 1.5, "10", null])(
            "rejects invalid seat count %s",
            async (count) => {
                const created = await createEvent();

                const res = await request(app)
                    .post(`/api/events/${created.id}/seats`)
                    .set("Authorization", `Bearer ${adminToken}`)
                    .send({ count });

                expect(res.status).toBe(400);

                const current = await request(app)
                    .get(`/api/events/${created.id}`);

                expect(current.body.availableSeats).toBe(100);
            }
        );

        it("returns 404 when adding seats to a missing event", async () => {
            const res = await request(app)
                .post("/api/events/missing/seats")
                .set("Authorization", `Bearer ${adminToken}`)
                .send({ count: 10 });

            expect(res.status).toBe(404);
        });
    });

    describe("Authorization", () => {
        const actions = [
            { method: "post", path: "/api/events" },
            { method: "patch", path: "/api/events/missing" },
            { method: "delete", path: "/api/events/missing" },
            { method: "post", path: "/api/events/missing/seats" }
        ] as const;

        it.each(actions)(
            "rejects normal user: $method $path",
            async ({ method, path }) => {
                const res = await request(app)[method](path)
                    .set("Authorization", `Bearer ${userToken}`)
                    .send(event);

                expect(res.status).toBe(403);
            }
        );

        it.each(actions)(
            "rejects unauthenticated user: $method $path",
            async ({ method, path }) => {
                const res = await request(app)[method](path)
                    .send(event);

                expect(res.status).toBe(401);
            }
        );

        it("rejects invalid JWT signatures", async () => {
            const invalidToken = jwt.sign(
                { sub: "attacker", role: "ADMIN" },
                "wrong-secret",
                { expiresIn: "1h" }
            );

            const res = await request(app)
                .post("/api/events")
                .set(
                    "Authorization",
                    `Bearer ${invalidToken}`
                )
                .send(event);

            expect(res.status).toBe(401);
        });

        it("rejects expired JWTs", async () => {
            const payload = jwt.decode(
                adminToken
            ) as jwt.JwtPayload;

            const expiredToken = jwt.sign(
                {
                    sub: payload.sub,
                    role: "ADMIN"
                },
                secret,
                { expiresIn: -1 }
            );

            const res = await request(app)
                .post("/api/events")
                .set(
                    "Authorization",
                    `Bearer ${expiredToken}`
                )
                .send(event);

            expect(res.status).toBe(401);
        });

        it("rejects invalid JWT roles", async () => {
            const payload = jwt.decode(
                userToken
            ) as jwt.JwtPayload;

            const invalidToken = jwt.sign(
                {
                    sub: payload.sub,
                    role: "UNKNOWN"
                },
                secret,
                { expiresIn: "1h" }
            );

            const res = await request(app)
                .post("/api/events")
                .set(
                    "Authorization",
                    `Bearer ${invalidToken}`
                )
                .send(event);

            expect(res.status).toBe(401);
        });
    });
});
