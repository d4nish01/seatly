import { beforeEach, afterEach, describe, it, expect } from "vitest";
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

    const secret = "event-api-test-secret";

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

    function auth(token: string) {
        return `Bearer ${token}`;
    }

    async function createEvent(input = event) {
        const res = await request(app)
            .post("/api/events")
            .set("Authorization", auth(adminToken))
            .send(input);

        expect(res.status).toBe(201);
        return res.body;
    }

    it.each([
        "/api/events",
        "/api/events/search",
        "/api/events/missing"
    ])("requires authentication for GET %s", async (path) => {
        const res = await request(app).get(path);
        expect(res.status).toBe(401);
    });

    it("only lists upcoming events at the catalogue endpoint", async () => {
        await createEvent();
        await createEvent({ ...event, code: "PAST100", startsAt: "2000-06-15T10:00:00.000Z" });
        const result = await request(app).get("/api/events").set("Authorization", auth(userToken));
        expect(result.status).toBe(200);
        expect(result.body.map((entry: { code: string }) => entry.code)).toEqual(["TECH101"]);
    });

    it("creates an event as admin", async () => {
        const created = await createEvent();
        expect(created.code).toBe("TECH101");
        expect(created.id).toBeDefined();
    });

    it("rejects duplicate event codes", async () => {
        await createEvent();

        const res = await request(app)
            .post("/api/events")
            .set("Authorization", auth(adminToken))
            .send(event);

        expect(res.status).toBe(409);
    });

    it("rejects invalid event input", async () => {
        const res = await request(app)
            .post("/api/events")
            .set("Authorization", auth(adminToken))
            .send({ ...event, availableSeats: -10 });

        expect(res.status).toBe(400);
    });

    it("rejects malformed JSON", async () => {
        const res = await request(app)
            .post("/api/events")
            .set("Authorization", auth(adminToken))
            .set("Content-Type", "application/json")
            .send('{"code":');

        expect(res.status).toBe(400);
    });

    it("lists events for authenticated users", async () => {
        await createEvent();

        const res = await request(app)
            .get("/api/events")
            .set("Authorization", auth(userToken));

        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(1);
    });

    it("retrieves an event by ID", async () => {
        const created = await createEvent();

        const res = await request(app)
            .get(`/api/events/${created.id}`)
            .set("Authorization", auth(userToken));

        expect(res.status).toBe(200);
        expect(res.body).toEqual(created);
    });

    it("returns 404 for a missing event", async () => {
        const res = await request(app)
            .get("/api/events/missing")
            .set("Authorization", auth(userToken));

        expect(res.status).toBe(404);
    });

    it("searches using the dedicated search endpoint", async () => {
        await createEvent();

        await createEvent({
            ...event,
            code: "MUSIC101",
            name: "Music Festival",
            category: "Music",
            venue: "Mumbai"
        });

        const res = await request(app)
            .get("/api/events/search")
            .set("Authorization", auth(userToken))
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
        expect(res.body[0].code).toBe("TECH101");
    });

    it("returns all events for an empty search", async () => {
        await createEvent();

        const res = await request(app)
            .get("/api/events/search")
            .set("Authorization", auth(userToken));

        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(1);
    });

    it("returns an empty array for no matches", async () => {
        await createEvent();

        const res = await request(app)
            .get("/api/events/search?name=unknown")
            .set("Authorization", auth(userToken));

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
    ])("rejects invalid search %s", async (query) => {
        const res = await request(app)
            .get(`/api/events/search?${query}`)
            .set("Authorization", auth(userToken));

        expect(res.status).toBe(400);
    });

    it("updates an event using PUT", async () => {
        const created = await createEvent();

        const res = await request(app)
            .put(`/api/events/${created.id}`)
            .set("Authorization", auth(adminToken))
            .send({ name: "Updated Conference" });

        expect(res.status).toBe(200);
        expect(res.body.name).toBe("Updated Conference");
    });

    it("rejects duplicate codes during update", async () => {
        await createEvent();

        const second = await createEvent({
            ...event,
            code: "TECH102"
        });

        const res = await request(app)
            .put(`/api/events/${second.id}`)
            .set("Authorization", auth(adminToken))
            .send({ code: "TECH101" });

        expect(res.status).toBe(409);
    });

    it("returns 404 when updating a missing event", async () => {
        const res = await request(app)
            .put("/api/events/missing")
            .set("Authorization", auth(adminToken))
            .send({ name: "Updated" });

        expect(res.status).toBe(404);
    });

    it("deletes an event as admin", async () => {
        const created = await createEvent();

        const res = await request(app)
            .delete(`/api/events/${created.id}`)
            .set("Authorization", auth(adminToken));

        expect(res.status).toBe(204);

        const current = await request(app)
            .get(`/api/events/${created.id}`)
            .set("Authorization", auth(userToken));

        expect(current.status).toBe(404);
    });

    it("returns 404 when deleting a missing event", async () => {
        const res = await request(app)
            .delete("/api/events/missing")
            .set("Authorization", auth(adminToken));

        expect(res.status).toBe(404);
    });

    it("adds seats using the required endpoint and body", async () => {
        const created = await createEvent();

        const res = await request(app)
            .post(`/api/events/${created.id}/add-seats`)
            .set("Authorization", auth(adminToken))
            .send({ seats: 50 });

        expect(res.status).toBe(200);
        expect(res.body.availableSeats).toBe(150);
    });

    it.each([0, -1, 1.5, "10", null])(
        "rejects invalid seat addition %s",
        async (seats) => {
            const created = await createEvent();

            const res = await request(app)
                .post(`/api/events/${created.id}/add-seats`)
                .set("Authorization", auth(adminToken))
                .send({ seats });

            expect(res.status).toBe(400);

            const current = await request(app)
                .get(`/api/events/${created.id}`)
                .set("Authorization", auth(userToken));

            expect(current.body.availableSeats).toBe(100);
        }
    );

    it("rejects the old count request field", async () => {
        const created = await createEvent();

        const res = await request(app)
            .post(`/api/events/${created.id}/add-seats`)
            .set("Authorization", auth(adminToken))
            .send({ count: 10 });

        expect(res.status).toBe(400);
    });

    it("returns 404 when adding seats to a missing event", async () => {
        const res = await request(app)
            .post("/api/events/missing/add-seats")
            .set("Authorization", auth(adminToken))
            .send({ seats: 10 });

        expect(res.status).toBe(404);
    });

    const actions = [
        { method: "post", path: "/api/events" },
        { method: "put", path: "/api/events/missing" },
        { method: "delete", path: "/api/events/missing" },
        { method: "post", path: "/api/events/missing/add-seats" }
    ] as const;

    it.each(actions)(
        "rejects normal user: $method $path",
        async ({ method, path }) => {
            const res = await request(app)[method](path)
                .set("Authorization", auth(userToken))
                .send(event);

            expect(res.status).toBe(403);
        }
    );

    it.each(actions)(
        "rejects anonymous user: $method $path",
        async ({ method, path }) => {
            const res = await request(app)[method](path)
                .send(event);

            expect(res.status).toBe(401);
        }
    );

    it("rejects invalid JWT signatures", async () => {
        const token = jwt.sign(
            { sub: "attacker", role: "ADMIN" },
            "wrong-secret",
            { expiresIn: "1h" }
        );

        const res = await request(app)
            .get("/api/events")
            .set("Authorization", auth(token));

        expect(res.status).toBe(401);
    });

    it("rejects expired JWTs", async () => {
        const payload = jwt.decode(adminToken) as jwt.JwtPayload;

        const token = jwt.sign(
            { sub: payload.sub, role: "ADMIN" },
            secret,
            { expiresIn: -1 }
        );

        const res = await request(app)
            .get("/api/events")
            .set("Authorization", auth(token));

        expect(res.status).toBe(401);
    });

    it("rejects invalid role claims", async () => {
        const payload = jwt.decode(userToken) as jwt.JwtPayload;

        const token = jwt.sign(
            { sub: payload.sub, role: "UNKNOWN" },
            secret,
            { expiresIn: "1h" }
        );

        const res = await request(app)
            .get("/api/events")
            .set("Authorization", auth(token));

        expect(res.status).toBe(401);
    });

    it("does not expose the old PATCH route", async () => {
        const created = await createEvent();

        const res = await request(app)
            .patch(`/api/events/${created.id}`)
            .set("Authorization", auth(adminToken))
            .send({ name: "Updated" });

        expect(res.status).toBe(404);
    });

    it("does not expose the old seats route", async () => {
        const created = await createEvent();

        const res = await request(app)
            .post(`/api/events/${created.id}/seats`)
            .set("Authorization", auth(adminToken))
            .send({ count: 10 });

        expect(res.status).toBe(404);
    });
});
