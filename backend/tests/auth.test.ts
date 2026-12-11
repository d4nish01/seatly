import { beforeEach, afterEach, describe, it, expect } from "vitest";
import Database from "better-sqlite3";
import request from "supertest";
import jwt from "jsonwebtoken";
import { Express } from "express";

import { createDatabase } from "../src/config/database";
import { createApp } from "../src/app";
import { UserRepository } from "../src/repositories/user.repository";
import { AuthService } from "../src/services/auth.service";

describe("Authentication", () => {
    let db: Database.Database;
    let app: Express;
    let repository: UserRepository;
    let service: AuthService;

    const secret = "test-secret-for-authentication-only";

    const user = {
        name: "Test User",
        email: "user@example.com",
        password: "StrongPassword123"
    };

    beforeEach(() => {
        db = createDatabase(":memory:");
        app = createApp(db, secret);
        repository = new UserRepository(db);
        service = new AuthService(repository, secret);
    });

    afterEach(() => {
        db.close();
    });

    it("registers a new user", async () => {
        const res = await request(app)
            .post("/api/auth/register")
            .send(user);

        expect(res.status).toBe(201);
        expect(res.body.id).toBeDefined();
        expect(res.body.email).toBe(user.email);
        expect(res.body.role).toBe("USER");
        expect(res.body.password).toBeUndefined();
        expect(res.body.passwordHash).toBeUndefined();
    });

    it("stores a hashed password", async () => {
        await request(app)
            .post("/api/auth/register")
            .send(user);

        const stored = repository.findByEmail(user.email);

        expect(stored?.passwordHash).toBeDefined();
        expect(stored?.passwordHash).not.toBe(user.password);
    });

    it("uses different salts for identical passwords", async () => {
        await service.register(user);

        await service.register({
            ...user,
            email: "second@example.com"
        });

        const first = repository.findByEmail(user.email);
        const second = repository.findByEmail("second@example.com");

        expect(first?.passwordHash).not.toBe(second?.passwordHash);
    });

    it("rejects duplicate email addresses", async () => {
        await request(app)
            .post("/api/auth/register")
            .send(user);

        const res = await request(app)
            .post("/api/auth/register")
            .send(user);

        expect(res.status).toBe(409);
    });

    it("rejects duplicate emails regardless of case", async () => {
        await service.register(user);

        const res = await request(app)
            .post("/api/auth/register")
            .send({
                ...user,
                email: "USER@EXAMPLE.COM"
            });

        expect(res.status).toBe(409);
    });

    it.each([
        { name: "" },
        { email: "invalid-email" },
        { password: "123" },
        { password: null },
        { password: 12345678 }
    ])("rejects invalid registration: %j", async (change) => {
        const res = await request(app)
            .post("/api/auth/register")
            .send({ ...user, ...change });

        expect(res.status).toBe(400);
    });

    it("rejects attempts to register as admin", async () => {
        const res = await request(app)
            .post("/api/auth/register")
            .send({ ...user, role: "ADMIN" });

        expect(res.status).toBe(400);
        expect(repository.findByEmail(user.email)).toBeUndefined();
    });

    it("logs in with valid credentials and returns JWT", async () => {
        await service.register(user);

        const res = await request(app)
            .post("/api/auth/login")
            .send({
                email: user.email,
                password: user.password
            });

        expect(res.status).toBe(200);
        expect(res.body.token).toBeDefined();
        expect(res.body.user.passwordHash).toBeUndefined();

        const payload = jwt.verify(
            res.body.token,
            secret,
            { algorithms: ["HS256"] }
        ) as jwt.JwtPayload;

        expect(payload.sub).toBe(res.body.user.id);
        expect(payload.role).toBe("USER");
        expect(payload.exp).toBeDefined();
    });

    it("rejects an incorrect password", async () => {
        await service.register(user);

        const res = await request(app)
            .post("/api/auth/login")
            .send({
                email: user.email,
                password: "WrongPassword123"
            });

        expect(res.status).toBe(401);
    });

    it("rejects login for an unknown email", async () => {
        const res = await request(app)
            .post("/api/auth/login")
            .send({
                email: "unknown@example.com",
                password: user.password
            });

        expect(res.status).toBe(401);
    });

    it("allows locally provisioned admins to log in", async () => {
        await service.createAdmin({
            ...user,
            email: "admin@example.com"
        });

        const res = await request(app)
            .post("/api/auth/login")
            .send({
                email: "admin@example.com",
                password: user.password
            });

        expect(res.status).toBe(200);

        const payload = jwt.verify(
            res.body.token,
            secret
        ) as jwt.JwtPayload;

        expect(payload.role).toBe("ADMIN");
    });

    it("prevents a registered user from creating events", async () => {
        await service.register(user);

        const login = await service.login(user);

        const res = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${login.token}`)
            .send({});

        expect(res.status).toBe(403);
    });

    it("allows a provisioned admin to create events", async () => {
        await service.createAdmin(user);

        const login = await service.login(user);

        const res = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${login.token}`)
            .send({
                code: "TECH101",
                name: "Tech Conference",
                venue: "Delhi",
                category: "Technology",
                startsAt: "2099-06-15T10:00:00.000Z",
                price: 50000,
                availableSeats: 100
            });

        expect(res.status).toBe(201);
    });
});
