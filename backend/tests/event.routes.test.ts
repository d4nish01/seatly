import { beforeEach, afterEach, describe, it, expect } from "vitest";
import Database from "better-sqlite3";
import { Express } from "express";
import jwt from "jsonwebtoken";
import request from "supertest";

import { createDatabase } from "../src/config/database";
import { createApp } from "../src/app";

describe("Event API", () => {
    let db: Database.Database;
    let app: Express;

    const secret = "test-secret-not-for-production";

    const adminToken = jwt.sign(
        { sub: "admin-1", role: "ADMIN" },
        secret,
        { algorithm: "HS256", expiresIn: "1h" }
    );

    const userToken = jwt.sign(
        { sub: "user-1", role: "USER" },
        secret,
        { algorithm: "HS256", expiresIn: "1h" }
    );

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
        app = createApp(db, secret);
    });

    afterEach(() => {
        db.close();
    });

    async function createEvent() {
        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${adminToken}`)
            .send(event);

        expect(response.status).toBe(201);

        return response.body;
    }

    describe("POST /api/events", () => {
        it("allows admin to create an event", async () => {
            const created = await createEvent();

            expect(created.id).toBeDefined();
            expect(created.code).toBe("TECH101");
        });

        it("rejects duplicate codes with 409", async () => {
            await createEvent();

            const response = await request(app)
                .post("/api/events")
                .set("Authorization", `Bearer ${adminToken}`)
                .send(event);

            expect(response.status).toBe(409);
        });

        it("rejects invalid input with 400", async () => {
            const response = await request(app)
                .post("/api/events")
                .set("Authorization", `Bearer ${adminToken}`)
                .send({
                    ...event,
                    availableSeats: -10
                });

            expect(response.status).toBe(400);
        });

        it("rejects malformed JSON with 400", async () => {
            const response = await request(app)
                .post("/api/events")
                .set("Authorization", `Bearer ${adminToken}`)
                .set("Content-Type", "application/json")
                .send('{"code":');

            expect(response.status).toBe(400);
        });
    });

    describe("GET /api/events", () => {
        it("allows public event listing", async () => {
            await createEvent();

            const response = await request(app)
                .get("/api/events");

            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(1);
        });

        it("filters events using query parameters", async () => {
            await createEvent();

            const response = await request(app)
                .get("/api/events")
                .query({
                    name: "tech",
                    venue: "Delhi",
                    minPrice: 40000,
                    maxPrice: 60000
                });

            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(1);
        });

        it("rejects invalid query parameters", async () => {
            const response = await request(app)
                .get("/api/events?minPrice=abc");

            expect(response.status).toBe(400);
        });

        it("rejects repeated numeric query parameters", async () => {
            const response = await request(app)
                .get("/api/events?minPrice=10&minPrice=20");

            expect(response.status).toBe(400);
        });
    });

    describe("GET /api/events/:id", () => {
        it("returns an event", async () => {
            const created = await createEvent();

            const response = await request(app)
                .get(`/api/events/${created.id}`);

            expect(response.status).toBe(200);
            expect(response.body).toEqual(created);
        });

        it("returns 404 for nonexistent events", async () => {
            const response = await request(app)
                .get("/api/events/missing");

            expect(response.status).toBe(404);
        });
    });

    describe("PATCH /api/events/:id", () => {
        it("allows admin to update an event", async () => {
            const created = await createEvent();

            const response = await request(app)
                .patch(`/api/events/${created.id}`)
                .set("Authorization", `Bearer ${adminToken}`)
                .send({ name: "Updated Conference" });

            expect(response.status).toBe(200);
            expect(response.body.name).toBe("Updated Conference");
        });

        it("rejects duplicate code updates", async () => {
            await createEvent();

            const second = await request(app)
                .post("/api/events")
                .set("Authorization", `Bearer ${adminToken}`)
                .send({
                    ...event,
                    code: "TECH102"
                });

            expect(second.status).toBe(201);

            const response = await request(app)
                .patch(`/api/events/${second.body.id}`)
                .set("Authorization", `Bearer ${adminToken}`)
                .send({ code: "TECH101" });

            expect(response.status).toBe(409);
        });

        it("returns 404 for nonexistent events", async () => {
            const response = await request(app)
                .patch("/api/events/missing")
                .set("Authorization", `Bearer ${adminToken}`)
                .send({ name: "Updated" });

            expect(response.status).toBe(404);
        });
    });

    describe("DELETE /api/events/:id", () => {
        it("allows admin to delete an event", async () => {
            const created = await createEvent();

            const response = await request(app)
                .delete(`/api/events/${created.id}`)
                .set("Authorization", `Bearer ${adminToken}`);

            expect(response.status).toBe(204);

            const result = await request(app)
                .get(`/api/events/${created.id}`);

            expect(result.status).toBe(404);
        });

        it("returns 404 for nonexistent events", async () => {
            const response = await request(app)
                .delete("/api/events/missing")
                .set("Authorization", `Bearer ${adminToken}`);

            expect(response.status).toBe(404);
        });
    });

    describe("POST /api/events/:id/seats", () => {
        it("allows admin to add seats", async () => {
            const created = await createEvent();

            const response = await request(app)
                .post(`/api/events/${created.id}/seats`)
                .set("Authorization", `Bearer ${adminToken}`)
                .send({ count: 50 });

            expect(response.status).toBe(200);
            expect(response.body.availableSeats).toBe(150);
        });

        it("rejects fractional seats without changing availability",
            async () => {
                const created = await createEvent();

                const response = await request(app)
                    .post(`/api/events/${created.id}/seats`)
                    .set("Authorization", `Bearer ${adminToken}`)
                    .send({ count: 2.5 });

                expect(response.status).toBe(400);

                const result = await request(app)
                    .get(`/api/events/${created.id}`);

                expect(result.body.availableSeats).toBe(100);
            }
        );
    });

    describe("Authorization", () => {
        const actions = [
            { method: "post", path: "/api/events" },
            { method: "patch", path: "/api/events/missing" },
            { method: "delete", path: "/api/events/missing" },
            { method: "post", path: "/api/events/missing/seats" }
        ] as const;

        it.each(actions)(
            "rejects regular user: $method $path",
            async ({ method, path }) => {
                const response = await request(app)[method](path)
                    .set("Authorization", `Bearer ${userToken}`)
                    .send(event);

                expect(response.status).toBe(403);
            }
        );

        it.each(actions)(
            "rejects anonymous user: $method $path",
            async ({ method, path }) => {
                const response = await request(app)[method](path)
                    .send(event);

                expect(response.status).toBe(401);
            }
        );

        it("rejects invalid JWT signatures", async () => {
            const token = jwt.sign(
                { sub: "attacker", role: "ADMIN" },
                "incorrect-secret"
            );

            const response = await request(app)
                .post("/api/events")
                .set("Authorization", `Bearer ${token}`)
                .send(event);

            expect(response.status).toBe(401);
        });

        it("rejects expired JWTs", async () => {
            const token = jwt.sign(
                { sub: "admin-1", role: "ADMIN" },
                secret,
                { expiresIn: -1 }
            );

            const response = await request(app)
                .post("/api/events")
                .set("Authorization", `Bearer ${token}`)
                .send(event);

            expect(response.status).toBe(401);
        });

        it("rejects JWTs without valid role claims", async () => {
            const token = jwt.sign(
                { sub: "user-1", role: "UNKNOWN" },
                secret
            );

            const response = await request(app)
                .post("/api/events")
                .set("Authorization", `Bearer ${token}`)
                .send(event);

            expect(response.status).toBe(401);
        });
    });
});
