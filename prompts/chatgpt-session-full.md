# ChatGPT conversation: Event Booking Test Plan

Shared link: https://chatgpt.com/share/6b1bbb3e-c5e8-83ee-964c-ba49664ca6a1

Exported verbatim from the shared conversation. Nothing edited or removed.


---

## user

PROMPT 1:
I am building a take-home: an Event Ticket Booking System, full-stack. Backend Node + TypeScript + Express + SQLite, frontend React + Tailwind. I work test-first.

Domain rules: unique event code rejected on duplicate add or update; ticket count must be a whole number, at least 1 and not more than seats available, invalid input must not change seats; past events cannot be booked; every booking stores user, event, ticket count, total price at booking time, booking datetime and status; cancel only by the booking owner and only before the event starts, it returns tickets to seats, and it cannot be cancelled twice. Auth is register and login with JWT. Event create, update and delete are admin only. Search by name, venue, category, date range and price range. Add seats is admin only. A user can list their own bookings.

Step 1: give me the test plan as a list of test cases grouped by rule. Then give me the complete backend file set for the first slice, Event model, repository, service and routes, with the failing tests written first and the minimal code that makes them pass. Output complete file contents with their paths, no placeholders and no ellipses.

---

## assistant

# Step 1 — Event Ticket Booking System (Test-Driven Development)

We'll build the backend in independent vertical slices, following the **Red → Green → Refactor** approach. Each slice will contain its tests, domain model, repository, service and API routes.

The first slice will cover Event Management, including CRUD operations, unique event codes, input validation, searching, adding seats and admin authorization.

## 1. Complete system test plan

### A. Authentication

| ID | Test case | Expected result |
|---|---|---|
| AUTH-01 | Register with valid credentials | User created |
| AUTH-02 | Register with existing email | Rejected |
| AUTH-03 | Register with invalid email | Rejected |
| AUTH-04 | Register with missing credentials | Rejected |
| AUTH-05 | Check stored password | Password is hashed |
| AUTH-06 | Login with correct credentials | JWT returned |
| AUTH-07 | Login with incorrect password | 401 Unauthorized |
| AUTH-08 | Login with unregistered email | 401 Unauthorized |
| AUTH-09 | Access protected route without JWT | 401 Unauthorized |
| AUTH-10 | Access protected route with invalid or expired JWT | 401 Unauthorized |
| AUTH-11 | Register by supplying admin role | Privilege escalation prevented |

### B. Event management

| ID | Test case | Expected result |
|---|---|---|
| EVT-01 | Create valid event | Event created |
| EVT-02 | Create event with duplicate code | 409 Conflict |
| EVT-03 | Create event with missing fields | 400 Bad Request |
| EVT-04 | Create event with negative price | Rejected |
| EVT-05 | Create event with negative seats | Rejected |
| EVT-06 | Create event with fractional seats | Rejected |
| EVT-07 | Create event with invalid datetime | Rejected |
| EVT-08 | Retrieve existing event | Event returned |
| EVT-09 | Retrieve nonexistent event | 404 Not Found |
| EVT-10 | Update existing event | Event updated |
| EVT-11 | Update code to another event's code | 409 Conflict |
| EVT-12 | Update event without changing its code | Successful |
| EVT-13 | Update nonexistent event | 404 Not Found |
| EVT-14 | Delete existing event | Event deleted |
| EVT-15 | Delete nonexistent event | 404 Not Found |
| EVT-16 | Regular user creates event | 403 Forbidden |
| EVT-17 | Regular user updates event | 403 Forbidden |
| EVT-18 | Regular user deletes event | 403 Forbidden |
| EVT-19 | Unauthenticated user modifies event | 401 Unauthorized |

### C. Event search

| ID | Test case | Expected result |
|---|---|---|
| SEARCH-01 | Search by name | Matching events |
| SEARCH-02 | Search by partial name | Matching events |
| SEARCH-03 | Search by venue | Matching events |
| SEARCH-04 | Search by category | Matching events |
| SEARCH-05 | Search by date range | Events within range |
| SEARCH-06 | Search by price range | Events within range |
| SEARCH-07 | Combine multiple filters | Events satisfying all filters |
| SEARCH-08 | Search with no matches | Empty array |
| SEARCH-09 | Search without filters | All events |
| SEARCH-10 | Invalid date or price range | 400 Bad Request |
| SEARCH-11 | Search with different letter case | Case-insensitive matches |

### D. Seat management

| ID | Test case | Expected result |
|---|---|---|
| SEAT-01 | Admin adds valid seat count | Seats increased |
| SEAT-02 | Add zero seats | Rejected |
| SEAT-03 | Add negative seats | Rejected |
| SEAT-04 | Add fractional seats | Rejected |
| SEAT-05 | Add seats to nonexistent event | 404 Not Found |
| SEAT-06 | Regular user adds seats | 403 Forbidden |
| SEAT-07 | Unauthenticated user adds seats | 401 Unauthorized |
| SEAT-08 | Invalid seat addition | Existing seats unchanged |

### E. Ticket booking

| ID | Test case | Expected result |
|---|---|---|
| BOOK-01 | Book valid ticket quantity | Booking created |
| BOOK-02 | Book one ticket | Successful |
| BOOK-03 | Book all available seats | Successful, zero seats remain |
| BOOK-04 | Book zero tickets | Rejected |
| BOOK-05 | Book negative tickets | Rejected |
| BOOK-06 | Book fractional tickets | Rejected |
| BOOK-07 | Book more than available seats | Rejected |
| BOOK-08 | Book sold-out event | Rejected |
| BOOK-09 | Book past event | Rejected |
| BOOK-10 | Book event at its start time | Rejected |
| BOOK-11 | Book nonexistent event | 404 Not Found |
| BOOK-12 | Book without authentication | 401 Unauthorized |
| BOOK-13 | Calculate total booking price | Quantity × event price |
| BOOK-14 | Verify booking datetime | Correct timestamp stored |
| BOOK-15 | Verify booking owner and event | Correct identifiers stored |
| BOOK-16 | Verify initial booking status | CONFIRMED |
| BOOK-17 | Invalid booking attempt | Seats unchanged |
| BOOK-18 | Change event price after booking | Original booking price unchanged |
| BOOK-19 | Concurrent bookings for limited seats | No overselling |
| BOOK-20 | Booking insertion fails | Seat deduction rolled back |

### F. Booking cancellation

| ID | Test case | Expected result |
|---|---|---|
| CANCEL-01 | Owner cancels before event starts | Status becomes CANCELLED |
| CANCEL-02 | Cancel valid booking | Seats restored |
| CANCEL-03 | Cancel another user's booking | 403 Forbidden |
| CANCEL-04 | Cancel already cancelled booking | 409 Conflict |
| CANCEL-05 | Cancel after event starts | Rejected |
| CANCEL-06 | Cancel exactly at event start | Rejected |
| CANCEL-07 | Cancel nonexistent booking | 404 Not Found |
| CANCEL-08 | Cancel without authentication | 401 Unauthorized |
| CANCEL-09 | Failed cancellation | Seats unchanged |
| CANCEL-10 | Concurrent cancellation attempts | Seats restored only once |
| CANCEL-11 | Cancellation database operation fails | Transaction rolled back |

### G. User booking history

| ID | Test case | Expected result |
|---|---|---|
| HISTORY-01 | User lists own bookings | Own bookings returned |
| HISTORY-02 | User with no bookings | Empty array |
| HISTORY-03 | User attempts to access others' bookings | No data leakage |
| HISTORY-04 | List confirmed and cancelled bookings | Both statuses returned |
| HISTORY-05 | List bookings without JWT | 401 Unauthorized |

---

## 2. Backend architecture

<box border radius="xl" padding={4} gap={2}>
  <box border radius="md" align="center" padding={3}>
    **React + Tailwind**
    <caption>Frontend client</caption>
  </box>
  <row justify="center"><icon name="arrow-down" color="secondary" size="lg"/></row>
  <box border radius="md" align="center" padding={3}>
    **Express Routes**
    <caption>HTTP requests and responses</caption>
  </box>
  <row justify="center"><icon name="arrow-down" color="secondary" size="lg"/></row>
  <box border radius="md" align="center" padding={3}>
    **Authentication & Authorization**
    <caption>JWT verification and role checks</caption>
  </box>
  <row justify="center"><icon name="arrow-down" color="secondary" size="lg"/></row>
  <box border radius="md" align="center" padding={3}>
    **Event Service**
    <caption>Validation and business rules</caption>
  </box>
  <row justify="center"><icon name="arrow-down" color="secondary" size="lg"/></row>
  <box border radius="md" align="center" padding={3}>
    **Event Repository**
    <caption>Parameterized SQL and persistence</caption>
  </box>
  <row justify="center"><icon name="arrow-down" color="secondary" size="lg"/></row>
  <box background="surface-secondary" radius="md" align="center" padding={3}>
    <icon name="database" size="2xl"/>
    **SQLite Database**
  </box>
</box>

### Implementation decisions

These are additional design decisions that were not explicitly specified in your requirements:

- **SQLite driver:** `better-sqlite3`.
- **Testing:** Vitest and Supertest, with a real in-memory SQLite database.
- **Money:** Integer minor units (paise for INR) to avoid floating-point rounding errors.
- **Datetime:** ISO 8601, normalized to UTC.
- **Event IDs:** UUIDs.
- **Event codes:** Case-insensitive uniqueness, normalized to uppercase.
- **Event update:** PATCH for partial updates.
- **Seats:** Initial availability is set during creation; subsequent seat additions use a dedicated endpoint.
- **Authorization:** Public event reads, admin-only modifications.

Full registration, login and booking implementation will be separate slices. The JWT verification middleware is included now because Event Management requires admin authorization.



---

## assistant

# Step 1 — Event Ticket Booking System (Test-Driven Development)

We'll build the backend in independent vertical slices, following the **Red → Green → Refactor** approach. Each slice will contain its tests, domain model, repository, service and API routes.

The first slice will cover Event Management, including CRUD operations, unique event codes, input validation, searching, adding seats and admin authorization.

## 1. Complete system test plan

### A. Authentication

| ID | Test case | Expected result |
|---|---|---|
| AUTH-01 | Register with valid credentials | User created |
| AUTH-02 | Register with existing email | Rejected |
| AUTH-03 | Register with invalid email | Rejected |
| AUTH-04 | Register with missing credentials | Rejected |
| AUTH-05 | Check stored password | Password is hashed |
| AUTH-06 | Login with correct credentials | JWT returned |
| AUTH-07 | Login with incorrect password | 401 Unauthorized |
| AUTH-08 | Login with unregistered email | 401 Unauthorized |
| AUTH-09 | Access protected route without JWT | 401 Unauthorized |
| AUTH-10 | Access protected route with invalid or expired JWT | 401 Unauthorized |
| AUTH-11 | Register by supplying admin role | Privilege escalation prevented |

### B. Event management

| ID | Test case | Expected result |
|---|---|---|
| EVT-01 | Create valid event | Event created |
| EVT-02 | Create event with duplicate code | 409 Conflict |
| EVT-03 | Create event with missing fields | 400 Bad Request |
| EVT-04 | Create event with negative price | Rejected |
| EVT-05 | Create event with negative seats | Rejected |
| EVT-06 | Create event with fractional seats | Rejected |
| EVT-07 | Create event with invalid datetime | Rejected |
| EVT-08 | Retrieve existing event | Event returned |
| EVT-09 | Retrieve nonexistent event | 404 Not Found |
| EVT-10 | Update existing event | Event updated |
| EVT-11 | Update code to another event's code | 409 Conflict |
| EVT-12 | Update event without changing its code | Successful |
| EVT-13 | Update nonexistent event | 404 Not Found |
| EVT-14 | Delete existing event | Event deleted |
| EVT-15 | Delete nonexistent event | 404 Not Found |
| EVT-16 | Regular user creates event | 403 Forbidden |
| EVT-17 | Regular user updates event | 403 Forbidden |
| EVT-18 | Regular user deletes event | 403 Forbidden |
| EVT-19 | Unauthenticated user modifies event | 401 Unauthorized |

### C. Event search

| ID | Test case | Expected result |
|---|---|---|
| SEARCH-01 | Search by name | Matching events |
| SEARCH-02 | Search by partial name | Matching events |
| SEARCH-03 | Search by venue | Matching events |
| SEARCH-04 | Search by category | Matching events |
| SEARCH-05 | Search by date range | Events within range |
| SEARCH-06 | Search by price range | Events within range |
| SEARCH-07 | Combine multiple filters | Events satisfying all filters |
| SEARCH-08 | Search with no matches | Empty array |
| SEARCH-09 | Search without filters | All events |
| SEARCH-10 | Invalid date or price range | 400 Bad Request |
| SEARCH-11 | Search with different letter case | Case-insensitive matches |

### D. Seat management

| ID | Test case | Expected result |
|---|---|---|
| SEAT-01 | Admin adds valid seat count | Seats increased |
| SEAT-02 | Add zero seats | Rejected |
| SEAT-03 | Add negative seats | Rejected |
| SEAT-04 | Add fractional seats | Rejected |
| SEAT-05 | Add seats to nonexistent event | 404 Not Found |
| SEAT-06 | Regular user adds seats | 403 Forbidden |
| SEAT-07 | Unauthenticated user adds seats | 401 Unauthorized |
| SEAT-08 | Invalid seat addition | Existing seats unchanged |

### E. Ticket booking

| ID | Test case | Expected result |
|---|---|---|
| BOOK-01 | Book valid ticket quantity | Booking created |
| BOOK-02 | Book one ticket | Successful |
| BOOK-03 | Book all available seats | Successful, zero seats remain |
| BOOK-04 | Book zero tickets | Rejected |
| BOOK-05 | Book negative tickets | Rejected |
| BOOK-06 | Book fractional tickets | Rejected |
| BOOK-07 | Book more than available seats | Rejected |
| BOOK-08 | Book sold-out event | Rejected |
| BOOK-09 | Book past event | Rejected |
| BOOK-10 | Book event at its start time | Rejected |
| BOOK-11 | Book nonexistent event | 404 Not Found |
| BOOK-12 | Book without authentication | 401 Unauthorized |
| BOOK-13 | Calculate total booking price | Quantity × event price |
| BOOK-14 | Verify booking datetime | Correct timestamp stored |
| BOOK-15 | Verify booking owner and event | Correct identifiers stored |
| BOOK-16 | Verify initial booking status | CONFIRMED |
| BOOK-17 | Invalid booking attempt | Seats unchanged |
| BOOK-18 | Change event price after booking | Original booking price unchanged |
| BOOK-19 | Concurrent bookings for limited seats | No overselling |
| BOOK-20 | Booking insertion fails | Seat deduction rolled back |

### F. Booking cancellation

| ID | Test case | Expected result |
|---|---|---|
| CANCEL-01 | Owner cancels before event starts | Status becomes CANCELLED |
| CANCEL-02 | Cancel valid booking | Seats restored |
| CANCEL-03 | Cancel another user's booking | 403 Forbidden |
| CANCEL-04 | Cancel already cancelled booking | 409 Conflict |
| CANCEL-05 | Cancel after event starts | Rejected |
| CANCEL-06 | Cancel exactly at event start | Rejected |
| CANCEL-07 | Cancel nonexistent booking | 404 Not Found |
| CANCEL-08 | Cancel without authentication | 401 Unauthorized |
| CANCEL-09 | Failed cancellation | Seats unchanged |
| CANCEL-10 | Concurrent cancellation attempts | Seats restored only once |
| CANCEL-11 | Cancellation database operation fails | Transaction rolled back |

### G. User booking history

| ID | Test case | Expected result |
|---|---|---|
| HISTORY-01 | User lists own bookings | Own bookings returned |
| HISTORY-02 | User with no bookings | Empty array |
| HISTORY-03 | User attempts to access others' bookings | No data leakage |
| HISTORY-04 | List confirmed and cancelled bookings | Both statuses returned |
| HISTORY-05 | List bookings without JWT | 401 Unauthorized |

---

## 2. Backend architecture

<box border radius="xl" padding={4} gap={2}>
  <box border radius="md" align="center" padding={3}>
    **React + Tailwind**
    <caption>Frontend client</caption>
  </box>
  <row justify="center"><icon name="arrow-down" color="secondary" size="lg"/></row>
  <box border radius="md" align="center" padding={3}>
    **Express Routes**
    <caption>HTTP requests and responses</caption>
  </box>
  <row justify="center"><icon name="arrow-down" color="secondary" size="lg"/></row>
  <box border radius="md" align="center" padding={3}>
    **Authentication & Authorization**
    <caption>JWT verification and role checks</caption>
  </box>
  <row justify="center"><icon name="arrow-down" color="secondary" size="lg"/></row>
  <box border radius="md" align="center" padding={3}>
    **Event Service**
    <caption>Validation and business rules</caption>
  </box>
  <row justify="center"><icon name="arrow-down" color="secondary" size="lg"/></row>
  <box border radius="md" align="center" padding={3}>
    **Event Repository**
    <caption>Parameterized SQL and persistence</caption>
  </box>
  <row justify="center"><icon name="arrow-down" color="secondary" size="lg"/></row>
  <box background="surface-secondary" radius="md" align="center" padding={3}>
    <icon name="database" size="2xl"/>
    **SQLite Database**
  </box>
</box>

### Implementation decisions

These are additional design decisions that were not explicitly specified in your requirements:

- **SQLite driver:** `better-sqlite3`.
- **Testing:** Vitest and Supertest, with a real in-memory SQLite database.
- **Money:** Integer minor units (paise for INR) to avoid floating-point rounding errors.
- **Datetime:** ISO 8601, normalized to UTC.
- **Event IDs:** UUIDs.
- **Event codes:** Case-insensitive uniqueness, normalized to uppercase.
- **Event update:** PATCH for partial updates.
- **Seats:** Initial availability is set during creation; subsequent seat additions use a dedicated endpoint.
- **Authorization:** Public event reads, admin-only modifications.

Full registration, login and booking implementation will be separate slices. The JWT verification middleware is included now because Event Management requires admin authorization.

## 3. Project directory structure

```text
event-ticket-booking/
└── backend/
    ├── package.json
    ├── tsconfig.json
    ├── vitest.config.ts
    ├── .env.example
    ├── .gitignore
    ├── src/
    │   ├── app.ts
    │   ├── server.ts
    │   ├── config/
    │   │   └── database.ts
    │   ├── models/
    │   │   └── event.model.ts
    │   ├── repositories/
    │   │   └── event.repository.ts
    │   ├── services/
    │   │   └── event.service.ts
    │   ├── routes/
    │   │   └── event.routes.ts
    │   ├── middleware/
    │   │   ├── auth.middleware.ts
    │   │   └── error.middleware.ts
    │   └── utils/
    │       └── app-error.ts
    └── tests/
        ├── event.repository.test.ts
        ├── event.service.test.ts
        └── event.routes.test.ts
```

## 4. Project configuration

### `backend/package.json`

<CodeBlock language="json">{
  "name": "event-ticket-booking-backend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage"
  },
  "engines": {
    "node": ">=22"
  },
  "dependencies": {
    "better-sqlite3": "^12.0.0",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "jsonwebtoken": "^9.0.2"
  },
  "devDependencies": {
    "@types/better-sqlite3": "^7.6.12",
    "@types/express": "^4.17.21",
    "@types/jsonwebtoken": "^9.0.7",
    "@types/node": "^22.0.0",
    "@types/supertest": "^6.0.2",
    "@vitest/coverage-v8": "^3.2.0",
    "supertest": "^7.0.0",
    "tsx": "^4.19.0",
    "typescript": "^5.8.0",
    "vitest": "^3.2.0"
  }
}</CodeBlock>

### `backend/tsconfig.json`

<CodeBlock language="json">{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "moduleResolution": "Node",
    "rootDir": "src",
    "outDir": "dist",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist", "tests"]
}</CodeBlock>

### `backend/vitest.config.ts`

<CodeBlock language="typescript">import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        environment: "node",
        include: ["tests/**/*.test.ts"],
        coverage: {
            provider: "v8",
            include: ["src/**/*.ts"],
            exclude: ["src/server.ts"],
            reporter: ["text", "html"]
        }
    }
});
</CodeBlock>

### `backend/.env.example`

```dotenv
PORT=3000
DATABASE_PATH=./database.sqlite
JWT_SECRET=
```

### `backend/.gitignore`

```gitignore
node_modules/
dist/
coverage/
.env
*.sqlite
*.sqlite-shm
*.sqlite-wal
```

---

# 5. RED phase — Write tests first

Create the following three test files before writing the implementation.

The repository tests verify database constraints, the service tests verify business rules, and the route tests verify the complete HTTP request lifecycle.

## 5.1 Repository tests

### `backend/tests/event.repository.test.ts`

<CodeBlock language="typescript">import { beforeEach, afterEach, describe, it, expect } from "vitest";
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
</CodeBlock>

## 5.2 Service tests

### `backend/tests/event.service.test.ts`

<CodeBlock language="typescript">import { beforeEach, afterEach, describe, it, expect } from "vitest";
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
</CodeBlock>

## 5.3 API integration tests

### `backend/tests/event.routes.test.ts`

<CodeBlock language="typescript">import { beforeEach, afterEach, describe, it, expect } from "vitest";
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
</CodeBlock>

### Run the RED phase

From the backend directory:

```bash
npm install
npm test
```

At this stage, the tests are expected to fail because the implementation files do not exist yet. As the files are introduced, the test runner will start evaluating the actual business behavior.

```bash
git add .
git commit -m "test: define event management requirements"
```

---

# 6. GREEN phase — Minimal implementation

Now implement the files needed to satisfy the tests.

## 6.1 Event model

### `backend/src/models/event.model.ts`

<CodeBlock language="typescript">export interface Event {
    id: string;
    code: string;
    name: string;
    venue: string;
    category: string;
    startsAt: string;
    price: number;
    availableSeats: number;
    createdAt: string;
    updatedAt: string;
}

export interface CreateEventInput {
    code: string;
    name: string;
    venue: string;
    category: string;
    startsAt: string;
    price: number;
    availableSeats: number;
}

export interface UpdateEventInput {
    code?: string;
    name?: string;
    venue?: string;
    category?: string;
    startsAt?: string;
    price?: number;
}

export interface EventFilters {
    name?: string;
    venue?: string;
    category?: string;
    dateFrom?: string;
    dateTo?: string;
    minPrice?: number;
    maxPrice?: number;
}
</CodeBlock>

The model defines the structure of our data. It does not perform SQL operations or handle HTTP requests.

Notice that `availableSeats` is deliberately excluded from `UpdateEventInput`. Seat inventory is managed independently.

## 6.2 Database configuration

### `backend/src/config/database.ts`

<CodeBlock language="typescript">import Database from "better-sqlite3";

export function createDatabase(
    path: string = "./database.sqlite"
): Database.Database {
    const db = new Database(path);

    db.pragma("foreign_keys = ON");
    db.pragma("journal_mode = WAL");
    db.pragma("busy_timeout = 5000");

    db.exec(`
        CREATE TABLE IF NOT EXISTS events (
            id TEXT PRIMARY KEY,

            code TEXT NOT NULL COLLATE NOCASE UNIQUE
                CHECK(length(trim(code)) > 0),

            name TEXT NOT NULL
                CHECK(length(trim(name)) > 0),

            venue TEXT NOT NULL
                CHECK(length(trim(venue)) > 0),

            category TEXT NOT NULL
                CHECK(length(trim(category)) > 0),

            starts_at TEXT NOT NULL,

            price INTEGER NOT NULL
                CHECK(
                    typeof(price) = 'integer'
                    AND price >= 0
                    AND price <= 9007199254740991
                ),

            available_seats INTEGER NOT NULL
                CHECK(
                    typeof(available_seats) = 'integer'
                    AND available_seats >= 0
                    AND available_seats <= 9007199254740991
                ),

            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_events_starts_at
            ON events(starts_at);

        CREATE INDEX IF NOT EXISTS idx_events_price
            ON events(price);

        CREATE INDEX IF NOT EXISTS idx_events_category
            ON events(category);
    `);

    return db;
}
</CodeBlock>

Important database protections:

- `UNIQUE` prevents duplicate codes even if the service validation is bypassed.
- `COLLATE NOCASE` prevents codes such as `TECH101` and `tech101` from coexisting.
- `CHECK` constraints prevent negative or fractional seat counts and prices.
- Foreign key enforcement is enabled for the upcoming booking tables.
- `:memory:` allows every test to use an isolated database without creating persistent files.

## 6.3 Application error class

### `backend/src/utils/app-error.ts`

<CodeBlock language="typescript">export class AppError extends Error {
    constructor(
        public readonly statusCode: number,
        message: string
    ) {
        super(message);

        this.name = "AppError";
    }
}
</CodeBlock>

This allows the service layer to report errors without depending on Express.

For example:

```typescript
throw new AppError(409, "Event code already exists");
```

The error middleware will convert this into an HTTP response.

## 6.4 Event repository

### `backend/src/repositories/event.repository.ts`

<CodeBlock language="typescript">import Database from "better-sqlite3";
import { randomUUID } from "node:crypto";

import {
    Event,
    CreateEventInput,
    UpdateEventInput,
    EventFilters
} from "../models/event.model";

export class EventRepository {
    constructor(private readonly db: Database.Database) {}

    private readonly selectFields = `
        id,
        code,
        name,
        venue,
        category,
        starts_at AS startsAt,
        price,
        available_seats AS availableSeats,
        created_at AS createdAt,
        updated_at AS updatedAt
    `;

    create(input: CreateEventInput): Event {
        const id = randomUUID();
        const now = new Date().toISOString();

        const event: Event = {
            id,
            ...input,
            createdAt: now,
            updatedAt: now
        };

        const stmt = this.db.prepare(`
            INSERT INTO events (
                id,
                code,
                name,
                venue,
                category,
                starts_at,
                price,
                available_seats,
                created_at,
                updated_at
            )
            VALUES (
                @id,
                @code,
                @name,
                @venue,
                @category,
                @startsAt,
                @price,
                @availableSeats,
                @createdAt,
                @updatedAt
            )
        `);

        stmt.run(event);

        return event;
    }

    findById(id: string): Event | undefined {
        const stmt = this.db.prepare(`
            SELECT ${this.selectFields}
            FROM events
            WHERE id = ?
        `);

        return stmt.get(id) as Event | undefined;
    }

    findByCode(code: string): Event | undefined {
        const stmt = this.db.prepare(`
            SELECT ${this.selectFields}
            FROM events
            WHERE code = ?
        `);

        return stmt.get(code) as Event | undefined;
    }

    search(filters: EventFilters): Event[] {
        const conditions: string[] = [];
        const params: Array<string | number> = [];

        if (filters.name !== undefined) {
            conditions.push(
                "instr(lower(name), lower(?)) > 0"
            );

            params.push(filters.name);
        }

        if (filters.venue !== undefined) {
            conditions.push(
                "instr(lower(venue), lower(?)) > 0"
            );

            params.push(filters.venue);
        }

        if (filters.category !== undefined) {
            conditions.push(
                "category = ? COLLATE NOCASE"
            );

            params.push(filters.category);
        }

        if (filters.dateFrom !== undefined) {
            conditions.push("starts_at >= ?");
            params.push(filters.dateFrom);
        }

        if (filters.dateTo !== undefined) {
            conditions.push("starts_at <= ?");
            params.push(filters.dateTo);
        }

        if (filters.minPrice !== undefined) {
            conditions.push("price >= ?");
            params.push(filters.minPrice);
        }

        if (filters.maxPrice !== undefined) {
            conditions.push("price <= ?");
            params.push(filters.maxPrice);
        }

        let sql = `
            SELECT ${this.selectFields}
            FROM events
        `;

        if (conditions.length > 0) {
            sql += " WHERE " + conditions.join(" AND ");
        }

        sql += " ORDER BY starts_at ASC, id ASC";

        return this.db.prepare(sql).all(...params) as Event[];
    }

    update(
        id: string,
        input: UpdateEventInput
    ): Event | undefined {
        const fields: string[] = [];
        const params: Array<string | number> = [];

        const columns = {
            code: "code",
            name: "name",
            venue: "venue",
            category: "category",
            startsAt: "starts_at",
            price: "price"
        } as const;

        for (const key of Object.keys(columns) as
            Array<keyof UpdateEventInput>) {

            const value = input[key];

            if (value !== undefined) {
                fields.push(`${columns[key]} = ?`);
                params.push(value);
            }
        }

        if (fields.length === 0) {
            return this.findById(id);
        }

        fields.push("updated_at = ?");
        params.push(new Date().toISOString());
        params.push(id);

        const stmt = this.db.prepare(`
            UPDATE events
            SET ${fields.join(", ")}
            WHERE id = ?
        `);

        const result = stmt.run(...params);

        if (result.changes === 0) {
            return undefined;
        }

        return this.findById(id);
    }

    delete(id: string): boolean {
        const stmt = this.db.prepare(`
            DELETE FROM events
            WHERE id = ?
        `);

        const result = stmt.run(id);

        return result.changes > 0;
    }

    addSeats(
        id: string,
        count: number
    ): Event | undefined {
        const stmt = this.db.prepare(`
            UPDATE events
            SET available_seats = available_seats + ?,
                updated_at = ?
            WHERE id = ?
            AND typeof(?) = 'integer'
            AND ? > 0
            AND available_seats <= 9007199254740991 - ?
        `);

        const result = stmt.run(
            count,
            new Date().toISOString(),
            id,
            count,
            count,
            count
        );

        if (result.changes === 0) {
            return undefined;
        }

        return this.findById(id);
    }
}
</CodeBlock>

### Why use a repository?

The repository is responsible only for interacting with the database.

For example, adding seats uses:

```sql
UPDATE events
SET available_seats = available_seats + ?
WHERE id = ?
```

This is preferable to reading the old seat count in JavaScript, calculating the new value and then writing it back. The SQL increment avoids a common lost-update problem.

All user-supplied search values are passed through prepared statement parameters rather than directly concatenated into SQL.

## 6.5 Event service

### `backend/src/services/event.service.ts`

<CodeBlock language="typescript">import {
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
</CodeBlock>

The service layer is the core business logic layer.

For duplicate event codes, we have two levels of protection:

<box border radius="lg" padding={3} gap={2}>
  <box background="surface" border radius="md" padding={2} align="center">
    Create or update event
  </box>
  <row justify="center"><icon name="arrow-down" color="secondary"/></row>
  <box border radius="md" padding={3} align="center">
    **Service validation**
    <caption>Does another event already use this code?</caption>
  </box>
  <grid columns={2} gap={2}>
    <grid-item>
      <col align="center">
        <caption>Yes</caption>
        <icon name="arrow-down" color="secondary"/>
        <box border radius="md" padding={2} width="100%">
          <text color="danger" textAlign="center" weight="medium">409 Conflict</text>
        </box>
      </col>
    </grid-item>
    <grid-item>
      <col align="center">
        <caption>No</caption>
        <icon name="arrow-down" color="secondary"/>
        <box border radius="md" padding={2} width="100%">
          <text textAlign="center" weight="medium">Repository write</text>
        </box>
        <icon name="arrow-down" color="secondary"/>
        <box border radius="md" padding={2} width="100%">
          <text textAlign="center">SQLite UNIQUE constraint</text>
        </box>
        <icon name="arrow-down" color="secondary"/>
        <caption>Success or 409 if conflict occurs</caption>
      </col>
    </grid-item>
  </grid>
</box>

The database constraint is particularly important because a service-level duplicate check alone cannot guarantee uniqueness under concurrent requests.

## 6.6 Authentication middleware

### `backend/src/middleware/auth.middleware.ts`

<CodeBlock language="typescript">import {
    Request,
    Response,
    NextFunction
} from "express";

import jwt from "jsonwebtoken";
import { AppError } from "../utils/app-error";

export interface AuthUser {
    id: string;
    role: "ADMIN" | "USER";
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
        }
    }
}

export function authenticate(secret: string) {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ): void => {
        const header = req.headers.authorization;

        if (!header) {
            next(new AppError(401, "Authentication required"));
            return;
        }

        const match = /^Bearer (\S+)$/i.exec(header);

        if (!match) {
            next(new AppError(401, "Invalid authorization header"));
            return;
        }

        try {
            const payload = jwt.verify(
                match[1],
                secret,
                { algorithms: ["HS256"] }
            );

            if (
                typeof payload === "string" ||
                typeof payload.sub !== "string" ||
                payload.sub.trim().length === 0 ||
                typeof payload.exp !== "number" ||
                (
                    payload.role !== "ADMIN" &&
                    payload.role !== "USER"
                )
            ) {
                next(new AppError(401, "Invalid token claims"));
                return;
            }

            req.user = {
                id: payload.sub,
                role: payload.role
            };

            next();
        } catch {
            next(new AppError(401, "Invalid or expired token"));
        }
    };
}

export function requireAdmin(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    if (!req.user) {
        next(new AppError(401, "Authentication required"));
        return;
    }

    if (req.user.role !== "ADMIN") {
        next(new AppError(403, "Admin access required"));
        return;
    }

    next();
}
</CodeBlock>

Authentication answers **who is making the request?**

Authorization answers **is that person allowed to perform this operation?**

The middleware verifies the JWT signature and expiration before trusting any user ID or role.

## 6.7 Error middleware

### `backend/src/middleware/error.middleware.ts`

<CodeBlock language="typescript">import {
    Request,
    Response,
    NextFunction
} from "express";

import { AppError } from "../utils/app-error";

export function errorHandler(
    error: unknown,
    req: Request,
    res: Response,
    next: NextFunction
): void {
    if (res.headersSent) {
        next(error);
        return;
    }

    if (error instanceof AppError) {
        res.status(error.statusCode).json({
            error: error.message
        });

        return;
    }

    if (
        error instanceof SyntaxError &&
        "status" in error &&
        error.status === 400
    ) {
        res.status(400).json({
            error: "Invalid JSON body"
        });

        return;
    }

    if (
        typeof error === "object" &&
        error !== null &&
        "type" in error &&
        error.type === "entity.too.large"
    ) {
        res.status(413).json({
            error: "Request body too large"
        });

        return;
    }

    console.error(error);

    res.status(500).json({
        error: "Internal server error"
    });
}
</CodeBlock>

This keeps internal database errors and stack traces from leaking into API responses.

## 6.8 Event routes

### `backend/src/routes/event.routes.ts`

<CodeBlock language="typescript">import { Router, Request, Response, NextFunction } from "express";

import { EventService } from "../services/event.service";
import {
    authenticate,
    requireAdmin
} from "../middleware/auth.middleware";

import { AppError } from "../utils/app-error";

function parsePrice(
    value: unknown,
    field: string
): number {
    if (
        typeof value !== "string" ||
        !/^\d+$/.test(value)
    ) {
        throw new AppError(
            400,
            `${field} must be a non-negative whole number`
        );
    }

    const number = Number(value);

    if (!Number.isSafeInteger(number)) {
        throw new AppError(400, `${field} is out of range`);
    }

    return number;
}

export function createEventRouter(
    service: EventService,
    jwtSecret: string
): Router {
    const router = Router();
    const auth = authenticate(jwtSecret);

    router.get(
        "/",
        (req: Request, res: Response, next: NextFunction) => {
            try {
                const filters: Record<string, unknown> = {};

                const textFields = [
                    "name",
                    "venue",
                    "category",
                    "dateFrom",
                    "dateTo"
                ];

                for (const field of textFields) {
                    if (req.query[field] !== undefined) {
                        filters[field] = req.query[field];
                    }
                }

                if (req.query.minPrice !== undefined) {
                    filters.minPrice = parsePrice(
                        req.query.minPrice,
                        "minPrice"
                    );
                }

                if (req.query.maxPrice !== undefined) {
                    filters.maxPrice = parsePrice(
                        req.query.maxPrice,
                        "maxPrice"
                    );
                }

                const events = service.search(filters);

                res.status(200).json(events);
            } catch (error) {
                next(error);
            }
        }
    );

    router.get(
        "/:id",
        (req: Request, res: Response, next: NextFunction) => {
            try {
                const event = service.getById(req.params.id);

                res.status(200).json(event);
            } catch (error) {
                next(error);
            }
        }
    );

    router.post(
        "/",
        auth,
        requireAdmin,
        (req: Request, res: Response, next: NextFunction) => {
            try {
                const event = service.create(req.body);

                res.status(201).json(event);
            } catch (error) {
                next(error);
            }
        }
    );

    router.patch(
        "/:id",
        auth,
        requireAdmin,
        (req: Request, res: Response, next: NextFunction) => {
            try {
                const event = service.update(
                    req.params.id,
                    req.body
                );

                res.status(200).json(event);
            } catch (error) {
                next(error);
            }
        }
    );

    router.delete(
        "/:id",
        auth,
        requireAdmin,
        (req: Request, res: Response, next: NextFunction) => {
            try {
                service.delete(req.params.id);

                res.status(204).send();
            } catch (error) {
                next(error);
            }
        }
    );

    router.post(
        "/:id/seats",
        auth,
        requireAdmin,
        (req: Request, res: Response, next: NextFunction) => {
            try {
                const event = service.addSeats(
                    req.params.id,
                    req.body?.count
                );

                res.status(200).json(event);
            } catch (error) {
                next(error);
            }
        }
    );

    return router;
}
</CodeBlock>

The routes do not contain SQL or domain rules. They extract request data, call the service and return the response.

## 6.9 Express application

### `backend/src/app.ts`

<CodeBlock language="typescript">import express, { Express } from "express";
import Database from "better-sqlite3";

import { EventRepository } from "./repositories/event.repository";
import { EventService } from "./services/event.service";
import { createEventRouter } from "./routes/event.routes";
import { errorHandler } from "./middleware/error.middleware";

export function createApp(
    db: Database.Database,
    jwtSecret: string
): Express {
    if (!jwtSecret) {
        throw new Error("JWT secret is required");
    }

    const app = express();

    app.disable("x-powered-by");

    app.use(express.json({
        limit: "100kb"
    }));

    const repository = new EventRepository(db);
    const service = new EventService(repository);

    app.get("/health", (req, res) => {
        res.status(200).json({
            status: "ok"
        });
    });

    app.use(
        "/api/events",
        createEventRouter(service, jwtSecret)
    );

    app.use((req, res) => {
        res.status(404).json({
            error: "Route not found"
        });
    });

    app.use(errorHandler);

    return app;
}
</CodeBlock>

We are using dependency injection:

```typescript
const repository = new EventRepository(db);
const service = new EventService(repository);
```

During testing, the database is in-memory. During normal execution, the database is a persistent SQLite file. The application logic remains exactly the same.

## 6.10 Server entry point

### `backend/src/server.ts`

<CodeBlock language="typescript">import "dotenv/config";

import { createDatabase } from "./config/database";
import { createApp } from "./app";

const port = Number(process.env.PORT ?? 3000);
const databasePath =
    process.env.DATABASE_PATH ?? "./database.sqlite";

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error(
        "JWT_SECRET must contain at least 32 characters"
    );
}

if (
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
) {
    throw new Error("Invalid PORT");
}

const db = createDatabase(databasePath);
const app = createApp(db, jwtSecret);

const server = app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});

server.on("error", (error) => {
    console.error(error);
    db.close();
    process.exit(1);
});

let shuttingDown = false;

function shutdown(): void {
    if (shuttingDown) {
        return;
    }

    shuttingDown = true;

    server.close(() => {
        db.close();
        process.exit(0);
    });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
</CodeBlock>

---

# 7. Running the backend

## Install dependencies

```bash
cd backend
npm install
```

## Configure environment variables

```bash
cp .env.example .env
```

Generate a secure JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into the `JWT_SECRET` field of `.env`.

## Run the tests

```bash
npm test
```

For continuous test-driven development:

```bash
npm run test:watch
```

For code coverage:

```bash
npm run test:coverage
```

For TypeScript compilation:

```bash
npm run build
```

Start the development server:

```bash
npm run dev
```

Verify that the server is responding:

```bash
curl http://localhost:3000/health
```

Expected response:

```json
{
  "status": "ok"
}
```

---

# 8. API endpoints

| Method | Endpoint | Access | Success |
|---|---|---|---|
| GET | `/health` | Public | 200 |
| GET | `/api/events` | Public | 200 |
| GET | `/api/events/:id` | Public | 200 |
| POST | `/api/events` | Admin | 201 |
| PATCH | `/api/events/:id` | Admin | 200 |
| DELETE | `/api/events/:id` | Admin | 204 |
| POST | `/api/events/:id/seats` | Admin | 200 |

## Generate a development admin JWT

Since registration and login belong to the next slice, generate a temporary admin token locally using the configured JWT secret.

```bash
export ADMIN_TOKEN=$(node -r dotenv/config -e \
"console.log(require('jsonwebtoken').sign(
{sub:'admin-1',role:'ADMIN'},
process.env.JWT_SECRET,
{algorithm:'HS256',expiresIn:'1h'}
))")
```

This is a development-only mechanism. The final application should issue admin tokens only after authenticating an existing admin account.

## Create an event

```bash
curl -X POST http://localhost:3000/api/events \
-H "Content-Type: application/json" \
-H "Authorization: Bearer $ADMIN_TOKEN" \
-d '{
    "code": "TECH101",
    "name": "Technology Conference",
    "venue": "Delhi",
    "category": "Technology",
    "startsAt": "2027-06-15T10:00:00+05:30",
    "price": 50000,
    "availableSeats": 100
}'
```

Here, `50000` represents ₹500 in minor currency units.

{@body const [price,setPrice] = DIL.useState("500")}
{@body const [seats,setSeats] = DIL.useState("100")}
<card gap={3}>
  <title>Event price and inventory example</title>
  <grid columns={2}>
    <grid-item>
      <label>Ticket price (₹)</label>
      <input inputType="number" value={price} onChange={setPrice}/>
    </grid-item>
    <grid-item>
      <label>Available seats</label>
      <input inputType="number" value={seats} onChange={setSeats}/>
    </grid-item>
  </grid>
  <divider/>
  <grid columns={2}>
    <grid-item>
      <caption>Stored price (paise)</caption>
      <title size="xl" tabularNums={true}>{Math.round(Math.max(0,Number(price)||0)*100).toLocaleString("en-IN")}</title>
    </grid-item>
    <grid-item>
      <caption>Potential gross ticket revenue</caption>
      <title size="xl" tabularNums={true}>₹{(Math.round(Math.max(0,Number(price)||0)*100)/100*Math.max(0,Math.floor(Number(seats)||0))).toLocaleString("en-IN",{maximumFractionDigits:2})}</title>
    </grid-item>
  </grid>
</card>

## List all events

```bash
curl http://localhost:3000/api/events
```

## Search events

```bash
curl "http://localhost:3000/api/events?name=tech&venue=Delhi&minPrice=10000&maxPrice=80000"
```

Search by date range:

```bash
curl -G http://localhost:3000/api/events \
--data-urlencode "dateFrom=2027-06-01T00:00:00+05:30" \
--data-urlencode "dateTo=2027-06-30T23:59:59.999+05:30"
```

## Update an event

Set the event ID using the actual ID returned from the API:

```bash
export EVENT_ID=$(curl -s http://localhost:3000/api/events \
| node -e "let s='';process.stdin.on('data',d=>s+=d);process.stdin.on('end',()=>console.log(JSON.parse(s)[0].id))")
```

```bash
curl -X PATCH "http://localhost:3000/api/events/$EVENT_ID" \
-H "Content-Type: application/json" \
-H "Authorization: Bearer $ADMIN_TOKEN" \
-d '{
    "name": "Advanced Technology Conference",
    "price": 75000
}'
```

## Add seats

```bash
curl -X POST "http://localhost:3000/api/events/$EVENT_ID/seats" \
-H "Content-Type: application/json" \
-H "Authorization: Bearer $ADMIN_TOKEN" \
-d '{"count":50}'
```

Expected availability: 150 seats.

## Delete an event

```bash
curl -X DELETE "http://localhost:3000/api/events/$EVENT_ID" \
-H "Authorization: Bearer $ADMIN_TOKEN"
```

Expected status: `204 No Content`.

---

# 9. REFACTOR phase

Once the tests pass, commit the implementation:

```bash
git add .
git commit -m "feat: implement event management with validation and admin authorization"
```

Potential refactoring opportunities include moving reusable validators into a separate module, introducing a repository interface when alternative persistence implementations are needed, and replacing inline schema initialization with versioned database migrations.

Do not introduce these abstractions unnecessarily before the core functionality works.

# 10. Development roadmap

<box border radius="xl" padding={3} gap={3}>
  <row align="start">
    <icon name="file-check" color="success" size="xl"/>
    <box flex={1} gap=1>
      **Slice 1 — Event management**
      <caption>Event CRUD, unique codes, search, seats, JWT authorization</caption>
      <text color="success" size="sm">Implementation provided</text>
    </box>
  </row>
  <divider/>
  <row align="start">
    <icon name="circle" color="secondary" size="xl"/>
    <box flex={1} gap=1>
      **Slice 2 — Authentication**
      <caption>User model, registration, password hashing, login, JWT generation and admin provisioning</caption>
    </box>
  </row>
  <divider/>
  <row align="start">
    <icon name="circle" color="secondary" size="xl"/>
    <box flex={1} gap=1>
      **Slice 3 — Ticket booking**
      <caption>Booking model, ticket validation, price snapshots and atomic seat deduction</caption>
    </box>
  </row>
  <divider/>
  <row align="start">
    <icon name="circle" color="secondary" size="xl"/>
    <box flex={1} gap=1>
      **Slice 4 — Cancellation**
      <caption>Ownership validation, event time restrictions and transactional seat restoration</caption>
    </box>
  </row>
  <divider/>
  <row align="start">
    <icon name="circle" color="secondary" size="xl"/>
    <box flex={1} gap=1>
      **Slice 5 — Booking history**
      <caption>User-specific booking retrieval and data isolation</caption>
    </box>
  </row>
  <divider/>
  <row align="start">
    <icon name="circle" color="secondary" size="xl"/>
    <box flex={1} gap=1>
      **Slice 6 — Frontend**
      <caption>React, Tailwind, authentication, event search, booking interface and admin dashboard</caption>
    </box>
  </row>
  <divider/>
  <row align="start">
    <icon name="circle" color="secondary" size="xl"/>
    <box flex={1} gap=1>
      **Slice 7 — Final delivery**
      <caption>End-to-end testing, README, Docker setup and deployment configuration</caption>
    </box>
  </row>
</box>

## 11. Important considerations for the next slice

The most important part of the booking system will be maintaining consistency between bookings and available seats.

When implementing ticket booking, we should use a database transaction containing both operations:

```sql
UPDATE events
SET available_seats = available_seats - ?
WHERE id = ?
AND available_seats >= ?
AND starts_at > ?;
```

Check that exactly one event row was updated, then insert the booking within the same transaction.

If either operation fails, the entire transaction must roll back. Cancellation will follow the same principle for changing booking status and restoring seats.

We will also need to define event deletion behavior once bookings exist. My recommendation is to prevent hard deletion of events with booking history, preserving the booking records and their price snapshots.

**Verification status:** All source files for the first slice have been provided with complete contents. I have not executed the npm installation, TypeScript compilation or test suite, so the Green phase is not independently verified. The dependency versions are selected rather than verified as the latest releases. Registration, login, booking transactions, frontend integration and persistent user-role validation remain intentionally outside this first slice.

---

## assistant

## 3. Project directory structure

```text
event-ticket-booking/
└── backend/
    ├── package.json
    ├── tsconfig.json
    ├── vitest.config.ts
    ├── .env.example
    ├── .gitignore
    ├── src/
    │   ├── app.ts
    │   ├── server.ts
    │   ├── config/
    │   │   └── database.ts
    │   ├── models/
    │   │   └── event.model.ts
    │   ├── repositories/
    │   │   └── event.repository.ts
    │   ├── services/
    │   │   └── event.service.ts
    │   ├── routes/
    │   │   └── event.routes.ts
    │   ├── middleware/
    │   │   ├── auth.middleware.ts
    │   │   └── error.middleware.ts
    │   └── utils/
    │       └── app-error.ts
    └── tests/
        ├── event.repository.test.ts
        ├── event.service.test.ts
        └── event.routes.test.ts
```

## 4. Project configuration

### `backend/package.json`

<CodeBlock language="json">{
  "name": "event-ticket-booking-backend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage"
  },
  "engines": {
    "node": ">=22"
  },
  "dependencies": {
    "better-sqlite3": "^12.0.0",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "jsonwebtoken": "^9.0.2"
  },
  "devDependencies": {
    "@types/better-sqlite3": "^7.6.12",
    "@types/express": "^4.17.21",
    "@types/jsonwebtoken": "^9.0.7",
    "@types/node": "^22.0.0",
    "@types/supertest": "^6.0.2",
    "@vitest/coverage-v8": "^3.2.0",
    "supertest": "^7.0.0",
    "tsx": "^4.19.0",
    "typescript": "^5.8.0",
    "vitest": "^3.2.0"
  }
}</CodeBlock>

### `backend/tsconfig.json`

<CodeBlock language="json">{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "moduleResolution": "Node",
    "rootDir": "src",
    "outDir": "dist",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist", "tests"]
}</CodeBlock>

### `backend/vitest.config.ts`

<CodeBlock language="typescript">import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        environment: "node",
        include: ["tests/**/*.test.ts"],
        coverage: {
            provider: "v8",
            include: ["src/**/*.ts"],
            exclude: ["src/server.ts"],
            reporter: ["text", "html"]
        }
    }
});
</CodeBlock>

### `backend/.env.example`

```dotenv
PORT=3000
DATABASE_PATH=./database.sqlite
JWT_SECRET=
```

### `backend/.gitignore`

```gitignore
node_modules/
dist/
coverage/
.env
*.sqlite
*.sqlite-shm
*.sqlite-wal
```

---

# 5. RED phase — Write tests first

Create the following three test files before writing the implementation.

The repository tests verify database constraints, the service tests verify business rules, and the route tests verify the complete HTTP request lifecycle.

## 5.1 Repository tests

### `backend/tests/event.repository.test.ts`

<CodeBlock language="typescript">import { beforeEach, afterEach, describe, it, expect } from "vitest";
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
</CodeBlock>

## 5.2 Service tests

### `backend/tests/event.service.test.ts`

<CodeBlock language="typescript">import { beforeEach, afterEach, describe, it, expect } from "vitest";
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
</CodeBlock>

## 5.3 API integration tests

### `backend/tests/event.routes.test.ts`

<CodeBlock language="typescript">import { beforeEach, afterEach, describe, it, expect } from "vitest";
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
</CodeBlock>

### Run the RED phase

From the backend directory:

```bash
npm install
npm test
```

At this stage, the tests are expected to fail because the implementation files do not exist yet. As the files are introduced, the test runner will start evaluating the actual business behavior.

```bash
git add .
git commit -m "test: define event management requirements"
```

---



---

## assistant

# 6. GREEN phase — Minimal implementation

Now implement the files needed to satisfy the tests.

## 6.1 Event model

### `backend/src/models/event.model.ts`

<CodeBlock language="typescript">export interface Event {
    id: string;
    code: string;
    name: string;
    venue: string;
    category: string;
    startsAt: string;
    price: number;
    availableSeats: number;
    createdAt: string;
    updatedAt: string;
}

export interface CreateEventInput {
    code: string;
    name: string;
    venue: string;
    category: string;
    startsAt: string;
    price: number;
    availableSeats: number;
}

export interface UpdateEventInput {
    code?: string;
    name?: string;
    venue?: string;
    category?: string;
    startsAt?: string;
    price?: number;
}

export interface EventFilters {
    name?: string;
    venue?: string;
    category?: string;
    dateFrom?: string;
    dateTo?: string;
    minPrice?: number;
    maxPrice?: number;
}
</CodeBlock>

The model defines the structure of our data. It does not perform SQL operations or handle HTTP requests.

Notice that `availableSeats` is deliberately excluded from `UpdateEventInput`. Seat inventory is managed independently.

## 6.2 Database configuration

### `backend/src/config/database.ts`

<CodeBlock language="typescript">import Database from "better-sqlite3";

export function createDatabase(
    path: string = "./database.sqlite"
): Database.Database {
    const db = new Database(path);

    db.pragma("foreign_keys = ON");
    db.pragma("journal_mode = WAL");
    db.pragma("busy_timeout = 5000");

    db.exec(`
        CREATE TABLE IF NOT EXISTS events (
            id TEXT PRIMARY KEY,

            code TEXT NOT NULL COLLATE NOCASE UNIQUE
                CHECK(length(trim(code)) > 0),

            name TEXT NOT NULL
                CHECK(length(trim(name)) > 0),

            venue TEXT NOT NULL
                CHECK(length(trim(venue)) > 0),

            category TEXT NOT NULL
                CHECK(length(trim(category)) > 0),

            starts_at TEXT NOT NULL,

            price INTEGER NOT NULL
                CHECK(
                    typeof(price) = 'integer'
                    AND price >= 0
                    AND price <= 9007199254740991
                ),

            available_seats INTEGER NOT NULL
                CHECK(
                    typeof(available_seats) = 'integer'
                    AND available_seats >= 0
                    AND available_seats <= 9007199254740991
                ),

            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_events_starts_at
            ON events(starts_at);

        CREATE INDEX IF NOT EXISTS idx_events_price
            ON events(price);

        CREATE INDEX IF NOT EXISTS idx_events_category
            ON events(category);
    `);

    return db;
}
</CodeBlock>

Important database protections:

- `UNIQUE` prevents duplicate codes even if the service validation is bypassed.
- `COLLATE NOCASE` prevents codes such as `TECH101` and `tech101` from coexisting.
- `CHECK` constraints prevent negative or fractional seat counts and prices.
- Foreign key enforcement is enabled for the upcoming booking tables.
- `:memory:` allows every test to use an isolated database without creating persistent files.

## 6.3 Application error class

### `backend/src/utils/app-error.ts`

<CodeBlock language="typescript">export class AppError extends Error {
    constructor(
        public readonly statusCode: number,
        message: string
    ) {
        super(message);

        this.name = "AppError";
    }
}
</CodeBlock>

This allows the service layer to report errors without depending on Express.

For example:

```typescript
throw new AppError(409, "Event code already exists");
```

The error middleware will convert this into an HTTP response.

## 6.4 Event repository

### `backend/src/repositories/event.repository.ts`

<CodeBlock language="typescript">import Database from "better-sqlite3";
import { randomUUID } from "node:crypto";

import {
    Event,
    CreateEventInput,
    UpdateEventInput,
    EventFilters
} from "../models/event.model";

export class EventRepository {
    constructor(private readonly db: Database.Database) {}

    private readonly selectFields = `
        id,
        code,
        name,
        venue,
        category,
        starts_at AS startsAt,
        price,
        available_seats AS availableSeats,
        created_at AS createdAt,
        updated_at AS updatedAt
    `;

    create(input: CreateEventInput): Event {
        const id = randomUUID();
        const now = new Date().toISOString();

        const event: Event = {
            id,
            ...input,
            createdAt: now,
            updatedAt: now
        };

        const stmt = this.db.prepare(`
            INSERT INTO events (
                id,
                code,
                name,
                venue,
                category,
                starts_at,
                price,
                available_seats,
                created_at,
                updated_at
            )
            VALUES (
                @id,
                @code,
                @name,
                @venue,
                @category,
                @startsAt,
                @price,
                @availableSeats,
                @createdAt,
                @updatedAt
            )
        `);

        stmt.run(event);

        return event;
    }

    findById(id: string): Event | undefined {
        const stmt = this.db.prepare(`
            SELECT ${this.selectFields}
            FROM events
            WHERE id = ?
        `);

        return stmt.get(id) as Event | undefined;
    }

    findByCode(code: string): Event | undefined {
        const stmt = this.db.prepare(`
            SELECT ${this.selectFields}
            FROM events
            WHERE code = ?
        `);

        return stmt.get(code) as Event | undefined;
    }

    search(filters: EventFilters): Event[] {
        const conditions: string[] = [];
        const params: Array<string | number> = [];

        if (filters.name !== undefined) {
            conditions.push(
                "instr(lower(name), lower(?)) > 0"
            );

            params.push(filters.name);
        }

        if (filters.venue !== undefined) {
            conditions.push(
                "instr(lower(venue), lower(?)) > 0"
            );

            params.push(filters.venue);
        }

        if (filters.category !== undefined) {
            conditions.push(
                "category = ? COLLATE NOCASE"
            );

            params.push(filters.category);
        }

        if (filters.dateFrom !== undefined) {
            conditions.push("starts_at >= ?");
            params.push(filters.dateFrom);
        }

        if (filters.dateTo !== undefined) {
            conditions.push("starts_at <= ?");
            params.push(filters.dateTo);
        }

        if (filters.minPrice !== undefined) {
            conditions.push("price >= ?");
            params.push(filters.minPrice);
        }

        if (filters.maxPrice !== undefined) {
            conditions.push("price <= ?");
            params.push(filters.maxPrice);
        }

        let sql = `
            SELECT ${this.selectFields}
            FROM events
        `;

        if (conditions.length > 0) {
            sql += " WHERE " + conditions.join(" AND ");
        }

        sql += " ORDER BY starts_at ASC, id ASC";

        return this.db.prepare(sql).all(...params) as Event[];
    }

    update(
        id: string,
        input: UpdateEventInput
    ): Event | undefined {
        const fields: string[] = [];
        const params: Array<string | number> = [];

        const columns = {
            code: "code",
            name: "name",
            venue: "venue",
            category: "category",
            startsAt: "starts_at",
            price: "price"
        } as const;

        for (const key of Object.keys(columns) as
            Array<keyof UpdateEventInput>) {

            const value = input[key];

            if (value !== undefined) {
                fields.push(`${columns[key]} = ?`);
                params.push(value);
            }
        }

        if (fields.length === 0) {
            return this.findById(id);
        }

        fields.push("updated_at = ?");
        params.push(new Date().toISOString());
        params.push(id);

        const stmt = this.db.prepare(`
            UPDATE events
            SET ${fields.join(", ")}
            WHERE id = ?
        `);

        const result = stmt.run(...params);

        if (result.changes === 0) {
            return undefined;
        }

        return this.findById(id);
    }

    delete(id: string): boolean {
        const stmt = this.db.prepare(`
            DELETE FROM events
            WHERE id = ?
        `);

        const result = stmt.run(id);

        return result.changes > 0;
    }

    addSeats(
        id: string,
        count: number
    ): Event | undefined {
        const stmt = this.db.prepare(`
            UPDATE events
            SET available_seats = available_seats + ?,
                updated_at = ?
            WHERE id = ?
            AND typeof(?) = 'integer'
            AND ? > 0
            AND available_seats <= 9007199254740991 - ?
        `);

        const result = stmt.run(
            count,
            new Date().toISOString(),
            id,
            count,
            count,
            count
        );

        if (result.changes === 0) {
            return undefined;
        }

        return this.findById(id);
    }
}
</CodeBlock>

### Why use a repository?

The repository is responsible only for interacting with the database.

For example, adding seats uses:

```sql
UPDATE events
SET available_seats = available_seats + ?
WHERE id = ?
```

This is preferable to reading the old seat count in JavaScript, calculating the new value and then writing it back. The SQL increment avoids a common lost-update problem.

All user-supplied search values are passed through prepared statement parameters rather than directly concatenated into SQL.

## 6.5 Event service

### `backend/src/services/event.service.ts`

<CodeBlock language="typescript">import {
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
</CodeBlock>

The service layer is the core business logic layer.

For duplicate event codes, we have two levels of protection:

<box border radius="lg" padding={3} gap={2}>
  <box background="surface" border radius="md" padding={2} align="center">
    Create or update event
  </box>
  <row justify="center"><icon name="arrow-down" color="secondary"/></row>
  <box border radius="md" padding={3} align="center">
    **Service validation**
    <caption>Does another event already use this code?</caption>
  </box>
  <grid columns={2} gap={2}>
    <grid-item>
      <col align="center">
        <caption>Yes</caption>
        <icon name="arrow-down" color="secondary"/>
        <box border radius="md" padding={2} width="100%">
          <text color="danger" textAlign="center" weight="medium">409 Conflict</text>
        </box>
      </col>
    </grid-item>
    <grid-item>
      <col align="center">
        <caption>No</caption>
        <icon name="arrow-down" color="secondary"/>
        <box border radius="md" padding={2} width="100%">
          <text textAlign="center" weight="medium">Repository write</text>
        </box>
        <icon name="arrow-down" color="secondary"/>
        <box border radius="md" padding={2} width="100%">
          <text textAlign="center">SQLite UNIQUE constraint</text>
        </box>
        <icon name="arrow-down" color="secondary"/>
        <caption>Success or 409 if conflict occurs</caption>
      </col>
    </grid-item>
  </grid>
</box>

The database constraint is particularly important because a service-level duplicate check alone cannot guarantee uniqueness under concurrent requests.

## 6.6 Authentication middleware

### `backend/src/middleware/auth.middleware.ts`

<CodeBlock language="typescript">import {
    Request,
    Response,
    NextFunction
} from "express";

import jwt from "jsonwebtoken";
import { AppError } from "../utils/app-error";

export interface AuthUser {
    id: string;
    role: "ADMIN" | "USER";
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
        }
    }
}

export function authenticate(secret: string) {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ): void => {
        const header = req.headers.authorization;

        if (!header) {
            next(new AppError(401, "Authentication required"));
            return;
        }

        const match = /^Bearer (\S+)$/i.exec(header);

        if (!match) {
            next(new AppError(401, "Invalid authorization header"));
            return;
        }

        try {
            const payload = jwt.verify(
                match[1],
                secret,
                { algorithms: ["HS256"] }
            );

            if (
                typeof payload === "string" ||
                typeof payload.sub !== "string" ||
                payload.sub.trim().length === 0 ||
                typeof payload.exp !== "number" ||
                (
                    payload.role !== "ADMIN" &&
                    payload.role !== "USER"
                )
            ) {
                next(new AppError(401, "Invalid token claims"));
                return;
            }

            req.user = {
                id: payload.sub,
                role: payload.role
            };

            next();
        } catch {
            next(new AppError(401, "Invalid or expired token"));
        }
    };
}

export function requireAdmin(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    if (!req.user) {
        next(new AppError(401, "Authentication required"));
        return;
    }

    if (req.user.role !== "ADMIN") {
        next(new AppError(403, "Admin access required"));
        return;
    }

    next();
}
</CodeBlock>

Authentication answers **who is making the request?**

Authorization answers **is that person allowed to perform this operation?**

The middleware verifies the JWT signature and expiration before trusting any user ID or role.

## 6.7 Error middleware

### `backend/src/middleware/error.middleware.ts`

<CodeBlock language="typescript">import {
    Request,
    Response,
    NextFunction
} from "express";

import { AppError } from "../utils/app-error";

export function errorHandler(
    error: unknown,
    req: Request,
    res: Response,
    next: NextFunction
): void {
    if (res.headersSent) {
        next(error);
        return;
    }

    if (error instanceof AppError) {
        res.status(error.statusCode).json({
            error: error.message
        });

        return;
    }

    if (
        error instanceof SyntaxError &&
        "status" in error &&
        error.status === 400
    ) {
        res.status(400).json({
            error: "Invalid JSON body"
        });

        return;
    }

    if (
        typeof error === "object" &&
        error !== null &&
        "type" in error &&
        error.type === "entity.too.large"
    ) {
        res.status(413).json({
            error: "Request body too large"
        });

        return;
    }

    console.error(error);

    res.status(500).json({
        error: "Internal server error"
    });
}
</CodeBlock>

This keeps internal database errors and stack traces from leaking into API responses.

## 6.8 Event routes

### `backend/src/routes/event.routes.ts`

<CodeBlock language="typescript">import { Router, Request, Response, NextFunction } from "express";

import { EventService } from "../services/event.service";
import {
    authenticate,
    requireAdmin
} from "../middleware/auth.middleware";

import { AppError } from "../utils/app-error";

function parsePrice(
    value: unknown,
    field: string
): number {
    if (
        typeof value !== "string" ||
        !/^\d+$/.test(value)
    ) {
        throw new AppError(
            400,
            `${field} must be a non-negative whole number`
        );
    }

    const number = Number(value);

    if (!Number.isSafeInteger(number)) {
        throw new AppError(400, `${field} is out of range`);
    }

    return number;
}

export function createEventRouter(
    service: EventService,
    jwtSecret: string
): Router {
    const router = Router();
    const auth = authenticate(jwtSecret);

    router.get(
        "/",
        (req: Request, res: Response, next: NextFunction) => {
            try {
                const filters: Record<string, unknown> = {};

                const textFields = [
                    "name",
                    "venue",
                    "category",
                    "dateFrom",
                    "dateTo"
                ];

                for (const field of textFields) {
                    if (req.query[field] !== undefined) {
                        filters[field] = req.query[field];
                    }
                }

                if (req.query.minPrice !== undefined) {
                    filters.minPrice = parsePrice(
                        req.query.minPrice,
                        "minPrice"
                    );
                }

                if (req.query.maxPrice !== undefined) {
                    filters.maxPrice = parsePrice(
                        req.query.maxPrice,
                        "maxPrice"
                    );
                }

                const events = service.search(filters);

                res.status(200).json(events);
            } catch (error) {
                next(error);
            }
        }
    );

    router.get(
        "/:id",
        (req: Request, res: Response, next: NextFunction) => {
            try {
                const event = service.getById(req.params.id);

                res.status(200).json(event);
            } catch (error) {
                next(error);
            }
        }
    );

    router.post(
        "/",
        auth,
        requireAdmin,
        (req: Request, res: Response, next: NextFunction) => {
            try {
                const event = service.create(req.body);

                res.status(201).json(event);
            } catch (error) {
                next(error);
            }
        }
    );

    router.patch(
        "/:id",
        auth,
        requireAdmin,
        (req: Request, res: Response, next: NextFunction) => {
            try {
                const event = service.update(
                    req.params.id,
                    req.body
                );

                res.status(200).json(event);
            } catch (error) {
                next(error);
            }
        }
    );

    router.delete(
        "/:id",
        auth,
        requireAdmin,
        (req: Request, res: Response, next: NextFunction) => {
            try {
                service.delete(req.params.id);

                res.status(204).send();
            } catch (error) {
                next(error);
            }
        }
    );

    router.post(
        "/:id/seats",
        auth,
        requireAdmin,
        (req: Request, res: Response, next: NextFunction) => {
            try {
                const event = service.addSeats(
                    req.params.id,
                    req.body?.count
                );

                res.status(200).json(event);
            } catch (error) {
                next(error);
            }
        }
    );

    return router;
}
</CodeBlock>

The routes do not contain SQL or domain rules. They extract request data, call the service and return the response.

## 6.9 Express application

### `backend/src/app.ts`

<CodeBlock language="typescript">import express, { Express } from "express";
import Database from "better-sqlite3";

import { EventRepository } from "./repositories/event.repository";
import { EventService } from "./services/event.service";
import { createEventRouter } from "./routes/event.routes";
import { errorHandler } from "./middleware/error.middleware";

export function createApp(
    db: Database.Database,
    jwtSecret: string
): Express {
    if (!jwtSecret) {
        throw new Error("JWT secret is required");
    }

    const app = express();

    app.disable("x-powered-by");

    app.use(express.json({
        limit: "100kb"
    }));

    const repository = new EventRepository(db);
    const service = new EventService(repository);

    app.get("/health", (req, res) => {
        res.status(200).json({
            status: "ok"
        });
    });

    app.use(
        "/api/events",
        createEventRouter(service, jwtSecret)
    );

    app.use((req, res) => {
        res.status(404).json({
            error: "Route not found"
        });
    });

    app.use(errorHandler);

    return app;
}
</CodeBlock>

We are using dependency injection:

```typescript
const repository = new EventRepository(db);
const service = new EventService(repository);
```

During testing, the database is in-memory. During normal execution, the database is a persistent SQLite file. The application logic remains exactly the same.

## 6.10 Server entry point

### `backend/src/server.ts`

<CodeBlock language="typescript">import "dotenv/config";

import { createDatabase } from "./config/database";
import { createApp } from "./app";

const port = Number(process.env.PORT ?? 3000);
const databasePath =
    process.env.DATABASE_PATH ?? "./database.sqlite";

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error(
        "JWT_SECRET must contain at least 32 characters"
    );
}

if (
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
) {
    throw new Error("Invalid PORT");
}

const db = createDatabase(databasePath);
const app = createApp(db, jwtSecret);

const server = app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});

server.on("error", (error) => {
    console.error(error);
    db.close();
    process.exit(1);
});

let shuttingDown = false;

function shutdown(): void {
    if (shuttingDown) {
        return;
    }

    shuttingDown = true;

    server.close(() => {
        db.close();
        process.exit(0);
    });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
</CodeBlock>

---

# 7. Running the backend

## Install dependencies

```bash
cd backend
npm install
```

## Configure environment variables

```bash
cp .env.example .env
```

Generate a secure JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into the `JWT_SECRET` field of `.env`.

## Run the tests

```bash
npm test
```

For continuous test-driven development:

```bash
npm run test:watch
```

For code coverage:

```bash
npm run test:coverage
```

For TypeScript compilation:

```bash
npm run build
```

Start the development server:

```bash
npm run dev
```

Verify that the server is responding:

```bash
curl http://localhost:3000/health
```

Expected response:

```json
{
  "status": "ok"
}
```

---

# 8. API endpoints

| Method | Endpoint | Access | Success |
|---|---|---|---|
| GET | `/health` | Public | 200 |
| GET | `/api/events` | Public | 200 |
| GET | `/api/events/:id` | Public | 200 |
| POST | `/api/events` | Admin | 201 |
| PATCH | `/api/events/:id` | Admin | 200 |
| DELETE | `/api/events/:id` | Admin | 204 |
| POST | `/api/events/:id/seats` | Admin | 200 |

## Generate a development admin JWT

Since registration and login belong to the next slice, generate a temporary admin token locally using the configured JWT secret.

```bash
export ADMIN_TOKEN=$(node -r dotenv/config -e \
"console.log(require('jsonwebtoken').sign(
{sub:'admin-1',role:'ADMIN'},
process.env.JWT_SECRET,
{algorithm:'HS256',expiresIn:'1h'}
))")
```

This is a development-only mechanism. The final application should issue admin tokens only after authenticating an existing admin account.

## Create an event

```bash
curl -X POST http://localhost:3000/api/events \
-H "Content-Type: application/json" \
-H "Authorization: Bearer $ADMIN_TOKEN" \
-d '{
    "code": "TECH101",
    "name": "Technology Conference",
    "venue": "Delhi",
    "category": "Technology",
    "startsAt": "2027-06-15T10:00:00+05:30",
    "price": 50000,
    "availableSeats": 100
}'
```

Here, `50000` represents ₹500 in minor currency units.

{@body const [price,setPrice] = DIL.useState("500")}
{@body const [seats,setSeats] = DIL.useState("100")}
<card gap={3}>
  <title>Event price and inventory example</title>
  <grid columns={2}>
    <grid-item>
      <label>Ticket price (₹)</label>
      <input inputType="number" value={price} onChange={setPrice}/>
    </grid-item>
    <grid-item>
      <label>Available seats</label>
      <input inputType="number" value={seats} onChange={setSeats}/>
    </grid-item>
  </grid>
  <divider/>
  <grid columns={2}>
    <grid-item>
      <caption>Stored price (paise)</caption>
      <title size="xl" tabularNums={true}>{Math.round(Math.max(0,Number(price)||0)*100).toLocaleString("en-IN")}</title>
    </grid-item>
    <grid-item>
      <caption>Potential gross ticket revenue</caption>
      <title size="xl" tabularNums={true}>₹{(Math.round(Math.max(0,Number(price)||0)*100)/100*Math.max(0,Math.floor(Number(seats)||0))).toLocaleString("en-IN",{maximumFractionDigits:2})}</title>
    </grid-item>
  </grid>
</card>

## List all events

```bash
curl http://localhost:3000/api/events
```

## Search events

```bash
curl "http://localhost:3000/api/events?name=tech&venue=Delhi&minPrice=10000&maxPrice=80000"
```

Search by date range:

```bash
curl -G http://localhost:3000/api/events \
--data-urlencode "dateFrom=2027-06-01T00:00:00+05:30" \
--data-urlencode "dateTo=2027-06-30T23:59:59.999+05:30"
```

## Update an event

Set the event ID using the actual ID returned from the API:

```bash
export EVENT_ID=$(curl -s http://localhost:3000/api/events \
| node -e "let s='';process.stdin.on('data',d=>s+=d);process.stdin.on('end',()=>console.log(JSON.parse(s)[0].id))")
```

```bash
curl -X PATCH "http://localhost:3000/api/events/$EVENT_ID" \
-H "Content-Type: application/json" \
-H "Authorization: Bearer $ADMIN_TOKEN" \
-d '{
    "name": "Advanced Technology Conference",
    "price": 75000
}'
```

## Add seats

```bash
curl -X POST "http://localhost:3000/api/events/$EVENT_ID/seats" \
-H "Content-Type: application/json" \
-H "Authorization: Bearer $ADMIN_TOKEN" \
-d '{"count":50}'
```

Expected availability: 150 seats.

## Delete an event

```bash
curl -X DELETE "http://localhost:3000/api/events/$EVENT_ID" \
-H "Authorization: Bearer $ADMIN_TOKEN"
```

Expected status: `204 No Content`.

---

# 9. REFACTOR phase

Once the tests pass, commit the implementation:

```bash
git add .
git commit -m "feat: implement event management with validation and admin authorization"
```

Potential refactoring opportunities include moving reusable validators into a separate module, introducing a repository interface when alternative persistence implementations are needed, and replacing inline schema initialization with versioned database migrations.

Do not introduce these abstractions unnecessarily before the core functionality works.

# 10. Development roadmap

<box border radius="xl" padding={3} gap={3}>
  <row align="start">
    <icon name="file-check" color="success" size="xl"/>
    <box flex={1} gap=1>
      **Slice 1 — Event management**
      <caption>Event CRUD, unique codes, search, seats, JWT authorization</caption>
      <text color="success" size="sm">Implementation provided</text>
    </box>
  </row>
  <divider/>
  <row align="start">
    <icon name="circle" color="secondary" size="xl"/>
    <box flex={1} gap=1>
      **Slice 2 — Authentication**
      <caption>User model, registration, password hashing, login, JWT generation and admin provisioning</caption>
    </box>
  </row>
  <divider/>
  <row align="start">
    <icon name="circle" color="secondary" size="xl"/>
    <box flex={1} gap=1>
      **Slice 3 — Ticket booking**
      <caption>Booking model, ticket validation, price snapshots and atomic seat deduction</caption>
    </box>
  </row>
  <divider/>
  <row align="start">
    <icon name="circle" color="secondary" size="xl"/>
    <box flex={1} gap=1>
      **Slice 4 — Cancellation**
      <caption>Ownership validation, event time restrictions and transactional seat restoration</caption>
    </box>
  </row>
  <divider/>
  <row align="start">
    <icon name="circle" color="secondary" size="xl"/>
    <box flex={1} gap=1>
      **Slice 5 — Booking history**
      <caption>User-specific booking retrieval and data isolation</caption>
    </box>
  </row>
  <divider/>
  <row align="start">
    <icon name="circle" color="secondary" size="xl"/>
    <box flex={1} gap=1>
      **Slice 6 — Frontend**
      <caption>React, Tailwind, authentication, event search, booking interface and admin dashboard</caption>
    </box>
  </row>
  <divider/>
  <row align="start">
    <icon name="circle" color="secondary" size="xl"/>
    <box flex={1} gap=1>
      **Slice 7 — Final delivery**
      <caption>End-to-end testing, README, Docker setup and deployment configuration</caption>
    </box>
  </row>
</box>

## 11. Important considerations for the next slice

The most important part of the booking system will be maintaining consistency between bookings and available seats.

When implementing ticket booking, we should use a database transaction containing both operations:

```sql
UPDATE events
SET available_seats = available_seats - ?
WHERE id = ?
AND available_seats >= ?
AND starts_at > ?;
```

Check that exactly one event row was updated, then insert the booking within the same transaction.

If either operation fails, the entire transaction must roll back. Cancellation will follow the same principle for changing booking status and restoring seats.

We will also need to define event deletion behavior once bookings exist. My recommendation is to prevent hard deletion of events with booking history, preserving the booking records and their price snapshots.

**Verification status:** All source files for the first slice have been provided with complete contents. I have not executed the npm installation, TypeScript compilation or test suite, so the Green phase is not independently verified. The dependency versions are selected rather than verified as the latest releases. Registration, login, booking transactions, frontend integration and persistent user-role validation remain intentionally outside this first slice.

---

## user



PROMPT 2:
Now the rest of the backend: bookings, cancel, add seats, search, JWT auth middleware, admin guard and the database schema. Write tests first for each behaviour. Complete files with paths, no placeholders.

---

## assistant

# Step 2 — Complete the backend using TDD

We will extend the existing Node.js + TypeScript + Express + SQLite backend without changing its architecture.

The previous slice already implements event CRUD, search, add seats, JWT authentication middleware and the admin guard. We will retain those implementations and their tests rather than introduce duplicate logic.

This slice completes:

- User registration and login with password hashing.
- Secure admin account provisioning.
- Booking creation with transactional seat deduction.
- Booking cancellation with transactional seat restoration.
- User-specific booking history.
- Database constraints and foreign keys.
- Protection against overselling and repeated cancellation.

## 1. Business rules and implementation decisions

| Operation | Rule |
|---|---|
| Registration | New accounts always receive the USER role |
| Login | Valid credentials return a JWT |
| Booking | Only authenticated users |
| Ticket quantity | Positive, safe whole number |
| Availability | Cannot book more than available seats |
| Event time | Booking permitted only before the event starts |
| Booking price | Stored permanently at booking time |
| Cancellation | Booking owner only |
| Cancellation time | Strictly before the event starts |
| Repeat cancellation | Returns 409 Conflict |
| Event deletion | Reject deletion when booking history exists |
| Seat deduction and restoration | Atomic SQLite transactions |
| Search | Existing public endpoint retained |
| Add seats | Existing admin-only endpoint retained |

Passwords will be hashed using Node.js's built-in `scrypt` with a random salt. This avoids introducing another external dependency.

The event deletion restriction is an additional design decision to preserve booking history. Admin accounts will be created through a local CLI script, not through public registration.

## 2. Updated project structure

```text
backend/
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── .env.example
├── .gitignore
├── src/
│   ├── app.ts
│   ├── server.ts
│   ├── config/
│   │   └── database.ts
│   ├── models/
│   │   ├── event.model.ts
│   │   ├── user.model.ts
│   │   └── booking.model.ts
│   ├── repositories/
│   │   ├── event.repository.ts
│   │   ├── user.repository.ts
│   │   └── booking.repository.ts
│   ├── services/
│   │   ├── event.service.ts
│   │   ├── auth.service.ts
│   │   └── booking.service.ts
│   ├── routes/
│   │   ├── event.routes.ts
│   │   ├── auth.routes.ts
│   │   └── booking.routes.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   └── error.middleware.ts
│   ├── scripts/
│   │   └── create-admin.ts
│   └── utils/
│       ├── app-error.ts
│       └── password.ts
└── tests/
    ├── event.repository.test.ts
    ├── event.service.test.ts
    ├── event.routes.test.ts
    ├── auth.test.ts
    ├── booking.service.test.ts
    ├── booking.routes.test.ts
    └── database.test.ts
```

## 3. Database relationships

<box border radius="xl" padding={3}>
  <svg viewBox="0 0 340 340" width="100%">
    <rect x="5" y="8" width="155" height="125" rx="6" fill="#64748b" fillOpacity=".09" stroke="#64748b"/>
    <rect x="180" y="8" width="155" height="125" rx="6" fill="#64748b" fillOpacity=".09" stroke="#64748b"/>
    <text x="82" y="29" fontSize="13" fontWeight="bold" textAnchor="middle" fill="currentColor">users</text>
    <text x="257" y="29" fontSize="13" fontWeight="bold" textAnchor="middle" fill="currentColor">events</text>
    <path d="M5 37H160 M180 37H335" stroke="#64748b" strokeOpacity=".6"/>
    {#each ["id (PK)","name","email (UNIQUE)","password_hash","role"] as field,i}
      <text x="15" y={53+i*16} fontSize="11" fill="currentColor">{field}</text>
    {/each}
    {#each ["id (PK)","code (UNIQUE)","starts_at","price","available_seats"] as field,i}
      <text x="190" y={53+i*16} fontSize="11" fill="currentColor">{field}</text>
    {/each}
    <path d="M82 133 V153 H123 V180 M257 133 V153 H217 V180" stroke="#64748b" strokeWidth="1.5" fill="none"/>
    <text x="69" y="146" fontSize="10" fill="currentColor">1</text>
    <text x="264" y="146" fontSize="10" fill="currentColor">1</text>
    <text x="103" y="173" fontSize="10" fill="currentColor">N</text>
    <text x="224" y="173" fontSize="10" fill="currentColor">N</text>
    <rect x="70" y="180" width="200" height="151" rx="6" fill="#64748b" fillOpacity=".09" stroke="#64748b"/>
    <text x="170" y="201" textAnchor="middle" fontSize="13" fontWeight="bold" fill="currentColor">bookings</text>
    <path d="M70 209H270" stroke="#64748b" strokeOpacity=".6"/>
    {#each ["id (PK)","user_id (FK)","event_id (FK)","ticket_count","total_price","booked_at","status"] as field,i}
      <text x="83" y={225+i*15} fontSize="11" fill="currentColor">{field}</text>
    {/each}
  </svg>
  <caption>One user can have many bookings. One event can have many bookings. Each booking belongs to exactly one user and one event.</caption>
</box>

# 4. RED phase — Tests first

Keep all three event test files from Prompt 1. The following are the additional test files for this slice.



---

## assistant

## 4.1 Authentication tests

### `backend/tests/auth.test.ts`

<CodeBlock language="typescript">import { beforeEach, afterEach, describe, it, expect } from "vitest";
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
</CodeBlock>

## 4.2 Booking and cancellation service tests

These tests use an actual SQLite database instead of mocking the repository. That allows us to test transaction rollback, foreign keys and seat consistency.

### `backend/tests/booking.service.test.ts`

<CodeBlock language="typescript">import { beforeEach, afterEach, describe, it, expect } from "vitest";
import Database from "better-sqlite3";

import { createDatabase } from "../src/config/database";
import { BookingRepository } from "../src/repositories/booking.repository";
import { EventRepository } from "../src/repositories/event.repository";
import { UserRepository } from "../src/repositories/user.repository";
import { BookingService } from "../src/services/booking.service";
import { AppError } from "../src/utils/app-error";

describe("Booking Service", () => {
    let db: Database.Database;
    let service: BookingService;
    let events: EventRepository;
    let bookings: BookingRepository;
    let userId: string;
    let otherUserId: string;
    let eventId: string;
    let now: Date;

    beforeEach(() => {
        db = createDatabase(":memory:");

        events = new EventRepository(db);
        bookings = new BookingRepository(db);

        const users = new UserRepository(db);

        userId = users.create({
            name: "First User",
            email: "first@example.com",
            passwordHash: "test-hash",
            role: "USER"
        }).id;

        otherUserId = users.create({
            name: "Second User",
            email: "second@example.com",
            passwordHash: "test-hash",
            role: "USER"
        }).id;

        eventId = events.create({
            code: "TECH101",
            name: "Tech Conference",
            venue: "Delhi",
            category: "Technology",
            startsAt: "2099-06-15T10:00:00.000Z",
            price: 50000,
            availableSeats: 10
        }).id;

        now = new Date("2099-06-14T10:00:00.000Z");

        service = new BookingService(
            db,
            bookings,
            events,
            () => now
        );
    });

    afterEach(() => {
        db.close();
    });

    function seats(): number {
        return events.findById(eventId)!.availableSeats;
    }

    function book(count: number = 2) {
        return service.create(userId, {
            eventId,
            ticketCount: count
        });
    }

    describe("Create booking", () => {
        it("stores every required booking field", () => {
            const booking = book(3);

            expect(booking.id).toBeDefined();
            expect(booking.userId).toBe(userId);
            expect(booking.eventId).toBe(eventId);
            expect(booking.ticketCount).toBe(3);
            expect(booking.totalPrice).toBe(150000);
            expect(booking.bookedAt).toBe(now.toISOString());
            expect(booking.status).toBe("CONFIRMED");
            expect(bookings.findById(booking.id)).toEqual(booking);
        });

        it("deducts the correct number of seats", () => {
            book(3);

            expect(seats()).toBe(7);
        });

        it("allows booking a single ticket", () => {
            expect(book(1).ticketCount).toBe(1);
            expect(seats()).toBe(9);
        });

        it("allows booking all available tickets", () => {
            book(10);

            expect(seats()).toBe(0);
        });

        it.each([
            0,
            -1,
            1.5,
            11,
            "2",
            null,
            undefined,
            NaN,
            Infinity,
            Number.MAX_SAFE_INTEGER + 1
        ])("rejects invalid quantity %s without changing seats", (count) => {
            expect(() => service.create(userId, {
                eventId,
                ticketCount: count
            })).toThrow(AppError);

            expect(seats()).toBe(10);
            expect(bookings.findByUserId(userId)).toEqual([]);
        });

        it("rejects missing event ID", () => {
            expect(() => service.create(userId, {
                ticketCount: 2
            })).toThrow(AppError);

            expect(seats()).toBe(10);
        });

        it("rejects nonexistent events", () => {
            expect(() => service.create(userId, {
                eventId: "missing",
                ticketCount: 2
            })).toThrow("Event not found");
        });

        it("rejects sold-out events", () => {
            book(10);

            expect(() => book(1)).toThrow("Not enough available seats");
            expect(seats()).toBe(0);
        });

        it("rejects past events", () => {
            now = new Date("2099-06-16T10:00:00.000Z");

            expect(() => book()).toThrow("Event has already started");
            expect(seats()).toBe(10);
        });

        it("rejects booking at the exact event start", () => {
            now = new Date("2099-06-15T10:00:00.000Z");

            expect(() => book()).toThrow("Event has already started");
            expect(seats()).toBe(10);
        });

        it("preserves the original booking price", () => {
            const booking = book(2);

            events.update(eventId, { price: 80000 });

            const stored = bookings.findById(booking.id);

            expect(stored?.totalPrice).toBe(100000);
            expect(book(1).totalPrice).toBe(80000);
        });

        it("ignores client-supplied price, status and owner", () => {
            const booking = service.create(userId, {
                eventId,
                ticketCount: 2,
                totalPrice: 1,
                status: "CANCELLED",
                userId: otherUserId
            });

            expect(booking.totalPrice).toBe(100000);
            expect(booking.status).toBe("CONFIRMED");
            expect(booking.userId).toBe(userId);
        });

        it("prevents overselling across successive bookings", () => {
            book(7);

            expect(() => service.create(otherUserId, {
                eventId,
                ticketCount: 4
            })).toThrow("Not enough available seats");

            expect(seats()).toBe(3);
        });

        it("rejects unsafe total prices without changing seats", () => {
            events.update(eventId, {
                price: Number.MAX_SAFE_INTEGER
            });

            expect(() => book(2)).toThrow("Total price is out of range");
            expect(seats()).toBe(10);
        });

        it("rolls back seat deduction when booking insertion fails", () => {
            db.exec(`
                CREATE TRIGGER fail_booking_insert
                BEFORE INSERT ON bookings
                BEGIN
                    SELECT RAISE(ABORT, 'Forced insertion failure');
                END;
            `);

            expect(() => book(2)).toThrow();

            expect(seats()).toBe(10);
            expect(bookings.findByUserId(userId)).toEqual([]);
        });

        it("rolls back seat deduction for a nonexistent user", () => {
            expect(() => service.create("missing-user", {
                eventId,
                ticketCount: 2
            })).toThrow();

            expect(seats()).toBe(10);
        });
    });

    describe("Cancel booking", () => {
        it("allows the owner to cancel before the event starts", () => {
            const booking = book(3);

            const cancelled = service.cancel(userId, booking.id);

            expect(cancelled.status).toBe("CANCELLED");
            expect(cancelled.totalPrice).toBe(150000);
            expect(cancelled.bookedAt).toBe(booking.bookedAt);
            expect(seats()).toBe(10);
        });

        it("restores the correct number of seats", () => {
            const first = book(3);
            book(2);

            expect(seats()).toBe(5);

            service.cancel(userId, first.id);

            expect(seats()).toBe(8);
        });

        it("rejects cancellation by another user", () => {
            const booking = book();

            expect(() => service.cancel(otherUserId, booking.id))
                .toThrow("You do not own this booking");

            expect(seats()).toBe(8);
            expect(bookings.findById(booking.id)?.status)
                .toBe("CONFIRMED");
        });

        it("rejects repeated cancellation", () => {
            const booking = book();

            service.cancel(userId, booking.id);

            expect(() => service.cancel(userId, booking.id))
                .toThrow("Booking already cancelled");

            expect(seats()).toBe(10);
        });

        it("rejects cancellation after the event starts", () => {
            const booking = book();

            now = new Date("2099-06-16T10:00:00.000Z");

            expect(() => service.cancel(userId, booking.id))
                .toThrow("Event has already started");

            expect(seats()).toBe(8);
            expect(bookings.findById(booking.id)?.status)
                .toBe("CONFIRMED");
        });

        it("rejects cancellation at the exact event start", () => {
            const booking = book();

            now = new Date("2099-06-15T10:00:00.000Z");

            expect(() => service.cancel(userId, booking.id))
                .toThrow("Event has already started");

            expect(seats()).toBe(8);
        });

        it("rejects nonexistent bookings", () => {
            expect(() => service.cancel(userId, "missing"))
                .toThrow("Booking not found");

            expect(seats()).toBe(10);
        });

        it("rolls back cancellation when seat restoration fails", () => {
            const booking = book();

            db.exec(`
                CREATE TRIGGER fail_seat_restore
                BEFORE UPDATE OF available_seats ON events
                WHEN NEW.available_seats > OLD.available_seats
                BEGIN
                    SELECT RAISE(ABORT, 'Forced restoration failure');
                END;
            `);

            expect(() => service.cancel(userId, booking.id))
                .toThrow();

            expect(seats()).toBe(8);
            expect(bookings.findById(booking.id)?.status)
                .toBe("CONFIRMED");
        });

        it("preserves added seats when restoring a booking", () => {
            const booking = book(3);

            events.addSeats(eventId, 5);
            service.cancel(userId, booking.id);

            expect(seats()).toBe(15);
        });
    });

    describe("Booking history", () => {
        it("returns only the authenticated user's bookings", () => {
            book(2);

            service.create(otherUserId, {
                eventId,
                ticketCount: 1
            });

            const result = service.list(userId);

            expect(result).toHaveLength(1);
            expect(result[0].userId).toBe(userId);
        });

        it("returns an empty array for a user without bookings", () => {
            expect(service.list(otherUserId)).toEqual([]);
        });

        it("includes confirmed and cancelled bookings", () => {
            const first = book(2);

            book(3);
            service.cancel(userId, first.id);

            const result = service.list(userId);

            expect(result).toHaveLength(2);
            expect(result.map(b => b.status).sort())
                .toEqual(["CANCELLED", "CONFIRMED"]);
        });
    });
});
</CodeBlock>

## 4.3 Booking API integration tests

### `backend/tests/booking.routes.test.ts`

<CodeBlock language="typescript">import { beforeEach, afterEach, describe, it, expect } from "vitest";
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
            .post(`/api/events/${eventId}/seats`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ count: 5 });

        expect(added.status).toBe(200);
        expect(added.body.availableSeats).toBe(12);

        expect((await cancel(booking.body.id)).status).toBe(200);
        expect(seats()).toBe(15);
    });
});
</CodeBlock>

## 4.4 Database constraint tests

### `backend/tests/database.test.ts`

<CodeBlock language="typescript">import { beforeEach, afterEach, describe, it, expect } from "vitest";
import Database from "better-sqlite3";

import { createDatabase } from "../src/config/database";
import { EventRepository } from "../src/repositories/event.repository";
import { UserRepository } from "../src/repositories/user.repository";

describe("Database constraints", () => {
    let db: Database.Database;
    let userId: string;
    let eventId: string;

    beforeEach(() => {
        db = createDatabase(":memory:");

        userId = new UserRepository(db).create({
            name: "Test User",
            email: "user@example.com",
            passwordHash: "test-hash",
            role: "USER"
        }).id;

        eventId = new EventRepository(db).create({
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

    function insertBooking(
        changes: Record<string, unknown> = {}
    ) {
        const booking = {
            id: "booking-1",
            userId,
            eventId,
            ticketCount: 2,
            totalPrice: 100000,
            bookedAt: "2099-06-14T10:00:00.000Z",
            status: "CONFIRMED",
            ...changes
        };

        db.prepare(`
            INSERT INTO bookings (
                id,
                user_id,
                event_id,
                ticket_count,
                total_price,
                booked_at,
                status
            )
            VALUES (
                @id,
                @userId,
                @eventId,
                @ticketCount,
                @totalPrice,
                @bookedAt,
                @status
            )
        `).run(booking);
    }

    it("enables foreign key enforcement", () => {
        expect(db.pragma("foreign_keys", { simple: true }))
            .toBe(1);
    });

    it("creates all required tables", () => {
        const tables = db.prepare(`
            SELECT name
            FROM sqlite_master
            WHERE type = 'table'
        `).all() as Array<{ name: string }>;

        expect(tables.map(t => t.name))
            .toEqual(expect.arrayContaining([
                "users", "events", "bookings"
            ]));
    });

    it("accepts a valid booking", () => {
        expect(() => insertBooking()).not.toThrow();
    });

    it("rejects a booking with a nonexistent user", () => {
        expect(() => insertBooking({
            userId: "missing"
        })).toThrow();
    });

    it("rejects a booking with a nonexistent event", () => {
        expect(() => insertBooking({
            eventId: "missing"
        })).toThrow();
    });

    it.each([0, -1, 1.5])(
        "rejects invalid ticket count %s",
        (ticketCount) => {
            expect(() => insertBooking({
                ticketCount
            })).toThrow();
        }
    );

    it.each([-1, 1.5])(
        "rejects invalid total price %s",
        (totalPrice) => {
            expect(() => insertBooking({
                totalPrice
            })).toThrow();
        }
    );

    it("rejects unsupported booking status", () => {
        expect(() => insertBooking({
            status: "UNKNOWN"
        })).toThrow();
    });

    it("prevents deletion of an event referenced by a booking", () => {
        insertBooking();

        expect(() => db.prepare(`
            DELETE FROM events WHERE id = ?
        `).run(eventId)).toThrow();
    });

    it("prevents deletion of a user referenced by a booking", () => {
        insertBooking();

        expect(() => db.prepare(`
            DELETE FROM users WHERE id = ?
        `).run(userId)).toThrow();
    });

    it("rejects invalid user roles", () => {
        expect(() => db.prepare(`
            UPDATE users SET role = 'OWNER' WHERE id = ?
        `).run(userId)).toThrow();
    });

    it("enforces unique email addresses", () => {
        expect(() => new UserRepository(db).create({
            name: "Another User",
            email: "USER@EXAMPLE.COM",
            passwordHash: "another-hash",
            role: "USER"
        })).toThrow();
    });
});
</CodeBlock>

Run the RED phase:

```bash
cd backend
npm test
```

The new tests should fail until the missing modules and database tables are implemented.

```bash
git add tests
git commit -m "test: define authentication booking and cancellation behavior"
```

---



---

## user

Done?

---

## assistant

Not yet. The **RED phase (tests-first)** is complete, but the GREEN phase (backend implementation) remains.

| Component | Status |
|---|---|
| Event CRUD | <text color="success">Implemented</text> |
| Event search | <text color="success">Implemented</text> |
| Add seats | <text color="success">Implemented</text> |
| JWT middleware | <text color="success">Implemented</text> |
| Admin guard | <text color="success">Implemented</text> |
| Registration and login | <text color="warning">Tests written</text> |
| Ticket booking | <text color="warning">Tests written</text> |
| Booking cancellation | <text color="warning">Tests written</text> |
| Booking history | <text color="warning">Tests written</text> |
| Complete database schema | <text color="warning">Tests written</text> |
| Test execution and verification | <text color="secondary">Pending</text> |

The remaining work is to provide the complete implementation files that satisfy these tests, integrate everything into `app.ts`, and verify the backend.

**Prompt 2 is not yet complete.**

---

## user

Then complete prompt 2

---

## assistant

# Prompt 2 — GREEN phase: Complete backend implementation

The tests for authentication, bookings, cancellation and database constraints have already been written above. Now we will implement the remaining files.

All code below is compatible with the interfaces and directory structure established in Prompt 1 and Prompt 2.

Retain these existing files and their tests:

- `event.model.ts`, `event.repository.ts`, `event.routes.ts`
- `event.service.ts`
- `error.middleware.ts`, `app-error.ts`
- `server.ts`, `tsconfig.json`, `vitest.config.ts`

We will replace the database schema, authentication middleware and application entry point, and add the remaining modules.

## 1. Complete database schema

Replace `backend/src/config/database.ts`.

```typescript
import Database from "better-sqlite3";

export function createDatabase(
    path: string = "./database.sqlite"
): Database.Database {
    const db = new Database(path);

    db.pragma("foreign_keys = ON");
    db.pragma("journal_mode = WAL");
    db.pragma("busy_timeout = 5000");

    db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY NOT NULL,

            name TEXT NOT NULL
                CHECK(length(trim(name)) > 0),

            email TEXT NOT NULL COLLATE NOCASE UNIQUE
                CHECK(length(trim(email)) > 0),

            password_hash TEXT NOT NULL,

            role TEXT NOT NULL DEFAULT 'USER'
                CHECK(role IN ('USER', 'ADMIN')),

            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS events (
            id TEXT PRIMARY KEY NOT NULL,

            code TEXT NOT NULL COLLATE NOCASE UNIQUE
                CHECK(length(trim(code)) > 0),

            name TEXT NOT NULL
                CHECK(length(trim(name)) > 0),

            venue TEXT NOT NULL
                CHECK(length(trim(venue)) > 0),

            category TEXT NOT NULL
                CHECK(length(trim(category)) > 0),

            starts_at TEXT NOT NULL,

            price INTEGER NOT NULL
                CHECK(
                    typeof(price) = 'integer'
                    AND price >= 0
                    AND price <= 9007199254740991
                ),

            available_seats INTEGER NOT NULL
                CHECK(
                    typeof(available_seats) = 'integer'
                    AND available_seats >= 0
                    AND available_seats <= 9007199254740991
                ),

            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS bookings (
            id TEXT PRIMARY KEY NOT NULL,

            user_id TEXT NOT NULL,

            event_id TEXT NOT NULL,

            ticket_count INTEGER NOT NULL
                CHECK(
                    typeof(ticket_count) = 'integer'
                    AND ticket_count >= 1
                    AND ticket_count <= 9007199254740991
                ),

            total_price INTEGER NOT NULL
                CHECK(
                    typeof(total_price) = 'integer'
                    AND total_price >= 0
                    AND total_price <= 9007199254740991
                ),

            booked_at TEXT NOT NULL,

            status TEXT NOT NULL DEFAULT 'CONFIRMED'
                CHECK(status IN ('CONFIRMED', 'CANCELLED')),

            FOREIGN KEY(user_id)
                REFERENCES users(id)
                ON DELETE RESTRICT,

            FOREIGN KEY(event_id)
                REFERENCES events(id)
                ON DELETE RESTRICT
        );

        CREATE INDEX IF NOT EXISTS idx_events_starts_at
            ON events(starts_at);

        CREATE INDEX IF NOT EXISTS idx_events_price
            ON events(price);

        CREATE INDEX IF NOT EXISTS idx_events_category
            ON events(category);

        CREATE INDEX IF NOT EXISTS idx_bookings_user_id
            ON bookings(user_id, booked_at);

        CREATE INDEX IF NOT EXISTS idx_bookings_event_id
            ON bookings(event_id);
    `);

    return db;
}
```

The schema prevents duplicate event codes, duplicate emails, invalid ticket quantities, invalid booking statuses and orphaned booking records.

---

## 2. User model

### `backend/src/models/user.model.ts`

```typescript
export type UserRole = "USER" | "ADMIN";

export interface User {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    createdAt: string;
}

export interface PublicUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    createdAt: string;
}

export interface CreateUserInput {
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
}

export interface RegisterInput {
    name: string;
    email: string;
    password: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface LoginResult {
    token: string;
    user: PublicUser;
}

export function toPublicUser(user: User): PublicUser {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
    };
}
```

## 3. Booking model

### `backend/src/models/booking.model.ts`

```typescript
export type BookingStatus = "CONFIRMED" | "CANCELLED";

export interface Booking {
    id: string;
    userId: string;
    eventId: string;
    ticketCount: number;
    totalPrice: number;
    bookedAt: string;
    status: BookingStatus;
}

export interface CreateBookingInput {
    eventId: string;
    ticketCount: number;
}

export interface InsertBookingInput {
    userId: string;
    eventId: string;
    ticketCount: number;
    totalPrice: number;
    bookedAt: string;
}
```

Booking price is stored as an integer in paise. It is not recalculated when retrieving a booking.

---

## 4. Password hashing utility

### `backend/src/utils/password.ts`

```typescript
import {
    randomBytes,
    scrypt,
    timingSafeEqual
} from "node:crypto";

const KEY_LENGTH = 64;

function deriveKey(
    password: string,
    salt: string
): Promise<Buffer> {
    return new Promise((resolve, reject) => {
        scrypt(
            password,
            salt,
            KEY_LENGTH,
            {
                N: 16384,
                r: 8,
                p: 5,
                maxmem: 64 * 1024 * 1024
            },
            (error, key) => {
                if (error) {
                    reject(error);
                    return;
                }

                resolve(key);
            }
        );
    });
}

export async function hashPassword(
    password: string
): Promise<string> {
    const salt = randomBytes(16).toString("hex");

    const key = await deriveKey(password, salt);

    return `scrypt:${salt}:${key.toString("hex")}`;
}

export async function verifyPassword(
    password: string,
    storedHash: string
): Promise<boolean> {
    const parts = storedHash.split(":");

    if (parts.length !== 3) {
        return false;
    }

    const [algorithm, salt, hash] = parts;

    if (
        algorithm !== "scrypt" ||
        !/^[a-f0-9]{32}$/.test(salt) ||
        !/^[a-f0-9]{128}$/.test(hash)
    ) {
        return false;
    }

    const expected = Buffer.from(hash, "hex");
    const actual = await deriveKey(password, salt);

    return timingSafeEqual(expected, actual);
}
```

This implementation uses asynchronous password hashing, unique random salts and timing-safe hash comparison. Plaintext passwords are never stored in SQLite.

## 5. User repository

### `backend/src/repositories/user.repository.ts`

```typescript
import Database from "better-sqlite3";
import { randomUUID } from "node:crypto";

import {
    User,
    CreateUserInput
} from "../models/user.model";

export class UserRepository {
    constructor(
        private readonly db: Database.Database
    ) {}

    private readonly selectFields = `
        id,
        name,
        email,
        password_hash AS passwordHash,
        role,
        created_at AS createdAt
    `;

    create(input: CreateUserInput): User {
        const user: User = {
            id: randomUUID(),
            name: input.name,
            email: input.email,
            passwordHash: input.passwordHash,
            role: input.role,
            createdAt: new Date().toISOString()
        };

        this.db.prepare(`
            INSERT INTO users (
                id,
                name,
                email,
                password_hash,
                role,
                created_at
            )
            VALUES (
                @id,
                @name,
                @email,
                @passwordHash,
                @role,
                @createdAt
            )
        `).run(user);

        return user;
    }

    findById(id: string): User | undefined {
        return this.db.prepare(`
            SELECT ${this.selectFields}
            FROM users
            WHERE id = ?
        `).get(id) as User | undefined;
    }

    findByEmail(email: string): User | undefined {
        return this.db.prepare(`
            SELECT ${this.selectFields}
            FROM users
            WHERE email = ?
        `).get(email) as User | undefined;
    }
}
```

## 6. Booking repository

### `backend/src/repositories/booking.repository.ts`

```typescript
import Database from "better-sqlite3";
import { randomUUID } from "node:crypto";

import {
    Booking,
    InsertBookingInput
} from "../models/booking.model";

export class BookingRepository {
    constructor(
        private readonly db: Database.Database
    ) {}

    private readonly selectFields = `
        id,
        user_id AS userId,
        event_id AS eventId,
        ticket_count AS ticketCount,
        total_price AS totalPrice,
        booked_at AS bookedAt,
        status
    `;

    create(input: InsertBookingInput): Booking {
        const booking: Booking = {
            id: randomUUID(),
            userId: input.userId,
            eventId: input.eventId,
            ticketCount: input.ticketCount,
            totalPrice: input.totalPrice,
            bookedAt: input.bookedAt,
            status: "CONFIRMED"
        };

        this.db.prepare(`
            INSERT INTO bookings (
                id,
                user_id,
                event_id,
                ticket_count,
                total_price,
                booked_at,
                status
            )
            VALUES (
                @id,
                @userId,
                @eventId,
                @ticketCount,
                @totalPrice,
                @bookedAt,
                @status
            )
        `).run(booking);

        return booking;
    }

    findById(id: string): Booking | undefined {
        return this.db.prepare(`
            SELECT ${this.selectFields}
            FROM bookings
            WHERE id = ?
        `).get(id) as Booking | undefined;
    }

    findByUserId(userId: string): Booking[] {
        return this.db.prepare(`
            SELECT ${this.selectFields}
            FROM bookings
            WHERE user_id = ?
            ORDER BY booked_at DESC, id DESC
        `).all(userId) as Booking[];
    }

    markCancelled(
        id: string,
        userId: string
    ): boolean {
        const result = this.db.prepare(`
            UPDATE bookings
            SET status = 'CANCELLED'
            WHERE id = ?
            AND user_id = ?
            AND status = 'CONFIRMED'
        `).run(id, userId);

        return result.changes === 1;
    }

    deductSeats(
        eventId: string,
        count: number,
        now: string
    ): boolean {
        const result = this.db.prepare(`
            UPDATE events
            SET available_seats = available_seats - ?,
                updated_at = ?
            WHERE id = ?
            AND available_seats >= ?
            AND starts_at > ?
            AND ? > 0
        `).run(
            count,
            now,
            eventId,
            count,
            now,
            count
        );

        return result.changes === 1;
    }

    restoreSeats(
        eventId: string,
        count: number,
        now: string
    ): boolean {
        const result = this.db.prepare(`
            UPDATE events
            SET available_seats = available_seats + ?,
                updated_at = ?
            WHERE id = ?
            AND available_seats <= 9007199254740991 - ?
            AND ? > 0
            AND starts_at > ?
        `).run(
            count,
            now,
            eventId,
            count,
            count,
            now
        );

        return result.changes === 1;
    }
}
```

Notice the condition `available_seats >= ?` during seat deduction. Even if multiple requests compete for the remaining seats, the database cannot deduct more seats than are available.

---



---

## assistant

# Prompt 2 — GREEN phase: Complete backend implementation

The tests for authentication, bookings, cancellation and database constraints have already been written above. Now we will implement the remaining files.

All code below is compatible with the interfaces and directory structure established in Prompt 1 and Prompt 2.

Retain these existing files and their tests:

- `event.model.ts`, `event.repository.ts`, `event.routes.ts`
- `event.service.ts`
- `error.middleware.ts`, `app-error.ts`
- `server.ts`, `tsconfig.json`, `vitest.config.ts`

We will replace the database schema, authentication middleware and application entry point, and add the remaining modules.

## 1. Complete database schema

Replace `backend/src/config/database.ts`.

```typescript
import Database from "better-sqlite3";

export function createDatabase(
    path: string = "./database.sqlite"
): Database.Database {
    const db = new Database(path);

    db.pragma("foreign_keys = ON");
    db.pragma("journal_mode = WAL");
    db.pragma("busy_timeout = 5000");

    db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY NOT NULL,

            name TEXT NOT NULL
                CHECK(length(trim(name)) > 0),

            email TEXT NOT NULL COLLATE NOCASE UNIQUE
                CHECK(length(trim(email)) > 0),

            password_hash TEXT NOT NULL,

            role TEXT NOT NULL DEFAULT 'USER'
                CHECK(role IN ('USER', 'ADMIN')),

            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS events (
            id TEXT PRIMARY KEY NOT NULL,

            code TEXT NOT NULL COLLATE NOCASE UNIQUE
                CHECK(length(trim(code)) > 0),

            name TEXT NOT NULL
                CHECK(length(trim(name)) > 0),

            venue TEXT NOT NULL
                CHECK(length(trim(venue)) > 0),

            category TEXT NOT NULL
                CHECK(length(trim(category)) > 0),

            starts_at TEXT NOT NULL,

            price INTEGER NOT NULL
                CHECK(
                    typeof(price) = 'integer'
                    AND price >= 0
                    AND price <= 9007199254740991
                ),

            available_seats INTEGER NOT NULL
                CHECK(
                    typeof(available_seats) = 'integer'
                    AND available_seats >= 0
                    AND available_seats <= 9007199254740991
                ),

            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS bookings (
            id TEXT PRIMARY KEY NOT NULL,

            user_id TEXT NOT NULL,

            event_id TEXT NOT NULL,

            ticket_count INTEGER NOT NULL
                CHECK(
                    typeof(ticket_count) = 'integer'
                    AND ticket_count >= 1
                    AND ticket_count <= 9007199254740991
                ),

            total_price INTEGER NOT NULL
                CHECK(
                    typeof(total_price) = 'integer'
                    AND total_price >= 0
                    AND total_price <= 9007199254740991
                ),

            booked_at TEXT NOT NULL,

            status TEXT NOT NULL DEFAULT 'CONFIRMED'
                CHECK(status IN ('CONFIRMED', 'CANCELLED')),

            FOREIGN KEY(user_id)
                REFERENCES users(id)
                ON DELETE RESTRICT,

            FOREIGN KEY(event_id)
                REFERENCES events(id)
                ON DELETE RESTRICT
        );

        CREATE INDEX IF NOT EXISTS idx_events_starts_at
            ON events(starts_at);

        CREATE INDEX IF NOT EXISTS idx_events_price
            ON events(price);

        CREATE INDEX IF NOT EXISTS idx_events_category
            ON events(category);

        CREATE INDEX IF NOT EXISTS idx_bookings_user_id
            ON bookings(user_id, booked_at);

        CREATE INDEX IF NOT EXISTS idx_bookings_event_id
            ON bookings(event_id);
    `);

    return db;
}
```

The schema prevents duplicate event codes, duplicate emails, invalid ticket quantities, invalid booking statuses and orphaned booking records.

---

## 2. User model

### `backend/src/models/user.model.ts`

```typescript
export type UserRole = "USER" | "ADMIN";

export interface User {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    createdAt: string;
}

export interface PublicUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    createdAt: string;
}

export interface CreateUserInput {
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
}

export interface RegisterInput {
    name: string;
    email: string;
    password: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface LoginResult {
    token: string;
    user: PublicUser;
}

export function toPublicUser(user: User): PublicUser {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
    };
}
```

## 3. Booking model

### `backend/src/models/booking.model.ts`

```typescript
export type BookingStatus = "CONFIRMED" | "CANCELLED";

export interface Booking {
    id: string;
    userId: string;
    eventId: string;
    ticketCount: number;
    totalPrice: number;
    bookedAt: string;
    status: BookingStatus;
}

export interface CreateBookingInput {
    eventId: string;
    ticketCount: number;
}

export interface InsertBookingInput {
    userId: string;
    eventId: string;
    ticketCount: number;
    totalPrice: number;
    bookedAt: string;
}
```

Booking price is stored as an integer in paise. It is not recalculated when retrieving a booking.

---

## 4. Password hashing utility

### `backend/src/utils/password.ts`

```typescript
import {
    randomBytes,
    scrypt,
    timingSafeEqual
} from "node:crypto";

const KEY_LENGTH = 64;

function deriveKey(
    password: string,
    salt: string
): Promise<Buffer> {
    return new Promise((resolve, reject) => {
        scrypt(
            password,
            salt,
            KEY_LENGTH,
            {
                N: 16384,
                r: 8,
                p: 5,
                maxmem: 64 * 1024 * 1024
            },
            (error, key) => {
                if (error) {
                    reject(error);
                    return;
                }

                resolve(key);
            }
        );
    });
}

export async function hashPassword(
    password: string
): Promise<string> {
    const salt = randomBytes(16).toString("hex");

    const key = await deriveKey(password, salt);

    return `scrypt:${salt}:${key.toString("hex")}`;
}

export async function verifyPassword(
    password: string,
    storedHash: string
): Promise<boolean> {
    const parts = storedHash.split(":");

    if (parts.length !== 3) {
        return false;
    }

    const [algorithm, salt, hash] = parts;

    if (
        algorithm !== "scrypt" ||
        !/^[a-f0-9]{32}$/.test(salt) ||
        !/^[a-f0-9]{128}$/.test(hash)
    ) {
        return false;
    }

    const expected = Buffer.from(hash, "hex");
    const actual = await deriveKey(password, salt);

    return timingSafeEqual(expected, actual);
}
```

This implementation uses asynchronous password hashing, unique random salts and timing-safe hash comparison. Plaintext passwords are never stored in SQLite.

## 5. User repository

### `backend/src/repositories/user.repository.ts`

```typescript
import Database from "better-sqlite3";
import { randomUUID } from "node:crypto";

import {
    User,
    CreateUserInput
} from "../models/user.model";

export class UserRepository {
    constructor(
        private readonly db: Database.Database
    ) {}

    private readonly selectFields = `
        id,
        name,
        email,
        password_hash AS passwordHash,
        role,
        created_at AS createdAt
    `;

    create(input: CreateUserInput): User {
        const user: User = {
            id: randomUUID(),
            name: input.name,
            email: input.email,
            passwordHash: input.passwordHash,
            role: input.role,
            createdAt: new Date().toISOString()
        };

        this.db.prepare(`
            INSERT INTO users (
                id,
                name,
                email,
                password_hash,
                role,
                created_at
            )
            VALUES (
                @id,
                @name,
                @email,
                @passwordHash,
                @role,
                @createdAt
            )
        `).run(user);

        return user;
    }

    findById(id: string): User | undefined {
        return this.db.prepare(`
            SELECT ${this.selectFields}
            FROM users
            WHERE id = ?
        `).get(id) as User | undefined;
    }

    findByEmail(email: string): User | undefined {
        return this.db.prepare(`
            SELECT ${this.selectFields}
            FROM users
            WHERE email = ?
        `).get(email) as User | undefined;
    }
}
```

## 6. Booking repository

### `backend/src/repositories/booking.repository.ts`

```typescript
import Database from "better-sqlite3";
import { randomUUID } from "node:crypto";

import {
    Booking,
    InsertBookingInput
} from "../models/booking.model";

export class BookingRepository {
    constructor(
        private readonly db: Database.Database
    ) {}

    private readonly selectFields = `
        id,
        user_id AS userId,
        event_id AS eventId,
        ticket_count AS ticketCount,
        total_price AS totalPrice,
        booked_at AS bookedAt,
        status
    `;

    create(input: InsertBookingInput): Booking {
        const booking: Booking = {
            id: randomUUID(),
            userId: input.userId,
            eventId: input.eventId,
            ticketCount: input.ticketCount,
            totalPrice: input.totalPrice,
            bookedAt: input.bookedAt,
            status: "CONFIRMED"
        };

        this.db.prepare(`
            INSERT INTO bookings (
                id,
                user_id,
                event_id,
                ticket_count,
                total_price,
                booked_at,
                status
            )
            VALUES (
                @id,
                @userId,
                @eventId,
                @ticketCount,
                @totalPrice,
                @bookedAt,
                @status
            )
        `).run(booking);

        return booking;
    }

    findById(id: string): Booking | undefined {
        return this.db.prepare(`
            SELECT ${this.selectFields}
            FROM bookings
            WHERE id = ?
        `).get(id) as Booking | undefined;
    }

    findByUserId(userId: string): Booking[] {
        return this.db.prepare(`
            SELECT ${this.selectFields}
            FROM bookings
            WHERE user_id = ?
            ORDER BY booked_at DESC, id DESC
        `).all(userId) as Booking[];
    }

    markCancelled(
        id: string,
        userId: string
    ): boolean {
        const result = this.db.prepare(`
            UPDATE bookings
            SET status = 'CANCELLED'
            WHERE id = ?
            AND user_id = ?
            AND status = 'CONFIRMED'
        `).run(id, userId);

        return result.changes === 1;
    }

    deductSeats(
        eventId: string,
        count: number,
        now: string
    ): boolean {
        const result = this.db.prepare(`
            UPDATE events
            SET available_seats = available_seats - ?,
                updated_at = ?
            WHERE id = ?
            AND available_seats >= ?
            AND starts_at > ?
            AND ? > 0
        `).run(
            count,
            now,
            eventId,
            count,
            now,
            count
        );

        return result.changes === 1;
    }

    restoreSeats(
        eventId: string,
        count: number,
        now: string
    ): boolean {
        const result = this.db.prepare(`
            UPDATE events
            SET available_seats = available_seats + ?,
                updated_at = ?
            WHERE id = ?
            AND available_seats <= 9007199254740991 - ?
            AND ? > 0
            AND starts_at > ?
        `).run(
            count,
            now,
            eventId,
            count,
            count,
            now
        );

        return result.changes === 1;
    }
}
```

Notice the condition `available_seats >= ?` during seat deduction. Even if multiple requests compete for the remaining seats, the database cannot deduct more seats than are available.

---

## 7. Authentication service

### `backend/src/services/auth.service.ts`

```typescript
import jwt from "jsonwebtoken";
import { randomBytes } from "node:crypto";

import { UserRepository } from "../repositories/user.repository";

import {
    PublicUser,
    UserRole,
    RegisterInput,
    LoginResult,
    toPublicUser
} from "../models/user.model";

import {
    hashPassword,
    verifyPassword
} from "../utils/password";

import { AppError } from "../utils/app-error";

export class AuthService {
    private readonly dummyHash =
        `scrypt:${randomBytes(16).toString("hex")}:${randomBytes(64).toString("hex")}`;

    constructor(
        private readonly repository: UserRepository,
        private readonly jwtSecret: string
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

    private validateName(value: unknown): string {
        if (
            typeof value !== "string" ||
            value.trim().length === 0 ||
            value.trim().length > 100
        ) {
            throw new AppError(400, "Invalid name");
        }

        return value.trim();
    }

    private validateEmail(value: unknown): string {
        if (typeof value !== "string") {
            throw new AppError(400, "Invalid email");
        }

        const email = value.trim().toLowerCase();

        if (
            email.length > 254 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {
            throw new AppError(400, "Invalid email");
        }

        return email;
    }

    private validatePassword(value: unknown): string {
        if (
            typeof value !== "string" ||
            value.length < 8 ||
            value.length > 128
        ) {
            throw new AppError(
                400,
                "Password must contain 8 to 128 characters"
            );
        }

        return value;
    }

    private validateRegistration(
        input: unknown
    ): RegisterInput {
        const data = this.requireObject(input);

        if ("role" in data) {
            throw new AppError(
                400,
                "Role cannot be supplied during registration"
            );
        }

        return {
            name: this.validateName(data.name),
            email: this.validateEmail(data.email),
            password: this.validatePassword(data.password)
        };
    }

    private async createAccount(
        input: unknown,
        role: UserRole
    ): Promise<PublicUser> {
        const data = this.validateRegistration(input);

        if (this.repository.findByEmail(data.email)) {
            throw new AppError(409, "Email already registered");
        }

        const passwordHash = await hashPassword(data.password);

        try {
            const user = this.repository.create({
                name: data.name,
                email: data.email,
                passwordHash,
                role
            });

            return toPublicUser(user);
        } catch (error) {
            if (
                typeof error === "object" &&
                error !== null &&
                "code" in error &&
                error.code === "SQLITE_CONSTRAINT_UNIQUE"
            ) {
                throw new AppError(
                    409,
                    "Email already registered"
                );
            }

            throw error;
        }
    }

    async register(input: unknown): Promise<PublicUser> {
        return this.createAccount(input, "USER");
    }

    async createAdmin(input: unknown): Promise<PublicUser> {
        return this.createAccount(input, "ADMIN");
    }

    async login(input: unknown): Promise<LoginResult> {
        const data = this.requireObject(input);

        const email = this.validateEmail(data.email);

        if (
            typeof data.password !== "string" ||
            data.password.length === 0 ||
            data.password.length > 128
        ) {
            throw new AppError(400, "Invalid password");
        }

        const password = data.password;
        const user = this.repository.findByEmail(email);

        const valid = await verifyPassword(
            password,
            user?.passwordHash ?? this.dummyHash
        );

        if (!user || !valid) {
            throw new AppError(
                401,
                "Invalid email or password"
            );
        }

        const token = jwt.sign(
            {
                sub: user.id,
                role: user.role
            },
            this.jwtSecret,
            {
                algorithm: "HS256",
                expiresIn: "1h"
            }
        );

        return {
            token,
            user: toPublicUser(user)
        };
    }
}
```

### Authentication flow

<box border radius="lg" padding={3} gap={2}>
  <box border radius="md" padding={2} align="center">
    POST /api/auth/login
    <caption>Email and password</caption>
  </box>
  <row justify="center"><icon name="arrow-down" color="secondary"/></row>
  <box border radius="md" padding={2} align="center">
    Find user in SQLite
  </box>
  <row justify="center"><icon name="arrow-down" color="secondary"/></row>
  <box border radius="md" padding={2} align="center">
    Verify password hash
  </box>
  <grid columns={2} gap={2}>
    <grid-item>
      <col align="center">
        <caption>Invalid</caption>
        <icon name="arrow-down" color="secondary"/>
        <box border radius="md" padding={2} width="100%">
          <text color="danger" textAlign="center">401 Unauthorized</text>
        </box>
      </col>
    </grid-item>
    <grid-item>
      <col align="center">
        <caption>Valid</caption>
        <icon name="arrow-down" color="secondary"/>
        <box border radius="md" padding={2} width="100%">
          <text color="success" textAlign="center">Generate JWT</text>
          <caption>Contains user ID, role and expiry</caption>
        </box>
      </col>
    </grid-item>
  </grid>
</box>

Public registration always creates a regular user. The client cannot choose its own role.

---

## 8. Booking service

This is the most important part of the backend because it maintains consistency between ticket availability and booking records.

### `backend/src/services/booking.service.ts`

```typescript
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
```

### How the booking transaction works

{@body const [available,setAvailable] = DIL.useState(10)}
{@body const [count,setCount] = DIL.useState("3")}
{@body const [failed,setFailed] = DIL.useState(false)}
{@body const qty=Number(count)}
{@body const valid=Number.isSafeInteger(qty)&&qty>=1&&qty<=available}
<card gap={3}>
  <title>Interactive booking transaction</title>
  <grid columns={2}>
    <grid-item>
      <caption>Initial available seats</caption>
      <title size="2xl" tabularNums={true}>{available}</title>
      <slider min={0} max={20} step={1} value={available} onChange={setAvailable}/>
    </grid-item>
    <grid-item>
      <label>Requested tickets</label>
      <input inputType="number" value={count} onChange={setCount}/>
    </grid-item>
  </grid>
  <checkbox checked={failed} onChange={setFailed}>Simulate booking insertion failure</checkbox>
  <divider/>
  <box gap={2}>
    <row>
      <text color="secondary">1. Validate ticket quantity</text>
      <spacer/>
      <text color={valid?"success":"danger"} weight="medium">{valid?"Passed":"Rejected"}</text>
    </row>
    <row>
      <text color="secondary">2. Deduct seats inside transaction</text>
      <spacer/>
      <text weight="medium">{valid?available-qty:available} seats</text>
    </row>
    <row>
      <text color="secondary">3. Insert booking</text>
      <spacer/>
      <text color={!valid?"secondary":failed?"danger":"success"} weight="medium">{!valid?"Skipped":failed?"Failed":"Successful"}</text>
    </row>
    <row>
      <text color="secondary">4. Transaction result</text>
      <spacer/>
      <text weight="medium">{!valid?"Rejected":failed?"ROLLBACK":"COMMIT"}</text>
    </row>
  </box>
  <divider/>
  <grid columns={2}>
    <grid-item>
      <caption>Final available seats</caption>
      <title size="2xl" tabularNums={true}>{valid&&!failed?available-qty:available}</title>
    </grid-item>
    <grid-item>
      <caption>Booking records created</caption>
      <title size="2xl">{valid&&!failed?1:0}</title>
    </grid-item>
  </grid>
</card>

`transaction.immediate()` starts an immediate SQLite transaction. It acquires the write reservation before reading the event's availability, preventing competing writers from making conflicting booking decisions.

If any operation throws an error, SQLite rolls back the entire transaction.

---

## 9. Additional regression tests for integration

Now that real user accounts exist, JWT verification should also check whether the account still exists and whether its current role matches the token.

There is also an edge case in seat management: an administrator should not be able to add so many seats that subsequent cancellation causes an integer overflow.

Write these additional tests before replacing the authentication middleware and event repository.

### `backend/tests/security.test.ts`

```typescript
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
            .post(`/api/events/${created.id}/seats`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ count: 1 });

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
```

## 10. JWT authentication middleware and admin guard

Replace `backend/src/middleware/auth.middleware.ts`.

```typescript
import {
    Request,
    Response,
    NextFunction
} from "express";

import jwt from "jsonwebtoken";

import { UserRepository } from "../repositories/user.repository";
import { UserRole } from "../models/user.model";
import { AppError } from "../utils/app-error";

export interface AuthUser {
    id: string;
    role: UserRole;
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
        }
    }
}

export function authenticate(
    secret: string,
    users: UserRepository
) {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ): void => {
        const header = req.headers.authorization;

        if (!header) {
            next(new AppError(
                401,
                "Authentication required"
            ));
            return;
        }

        const match = /^Bearer (\S+)$/i.exec(header);

        if (!match) {
            next(new AppError(
                401,
                "Invalid authorization header"
            ));
            return;
        }

        let payload: jwt.JwtPayload | string;

        try {
            payload = jwt.verify(
                match[1],
                secret,
                { algorithms: ["HS256"] }
            );
        } catch {
            next(new AppError(
                401,
                "Invalid or expired token"
            ));
            return;
        }

        if (
            typeof payload === "string" ||
            typeof payload.sub !== "string" ||
            payload.sub.trim().length === 0 ||
            typeof payload.exp !== "number" ||
            (
                payload.role !== "ADMIN" &&
                payload.role !== "USER"
            )
        ) {
            next(new AppError(
                401,
                "Invalid token claims"
            ));
            return;
        }

        try {
            const user = users.findById(payload.sub);

            if (!user || user.role !== payload.role) {
                next(new AppError(
                    401,
                    "Invalid account or token claims"
                ));
                return;
            }

            req.user = {
                id: user.id,
                role: user.role
            };

            next();
        } catch (error) {
            next(error);
        }
    };
}

export function requireAdmin(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    if (!req.user) {
        next(new AppError(
            401,
            "Authentication required"
        ));
        return;
    }

    if (req.user.role !== "ADMIN") {
        next(new AppError(
            403,
            "Admin access required"
        ));
        return;
    }

    next();
}
```

The middleware now checks the signature, algorithm, expiry, account existence and current account role.

The admin guard only runs after successful authentication.

---

## 11. Authentication routes

### `backend/src/routes/auth.routes.ts`

```typescript
import {
    Router,
    Request,
    Response,
    NextFunction
} from "express";

import { AuthService } from "../services/auth.service";

export function createAuthRouter(
    service: AuthService
): Router {
    const router = Router();

    router.post(
        "/register",
        async (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                const user = await service.register(req.body);

                res.status(201).json(user);
            } catch (error) {
                next(error);
            }
        }
    );

    router.post(
        "/login",
        async (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                const result = await service.login(req.body);

                res.status(200).json(result);
            } catch (error) {
                next(error);
            }
        }
    );

    return router;
}
```

## 12. Booking routes

### `backend/src/routes/booking.routes.ts`

```typescript
import {
    Router,
    Request,
    Response,
    NextFunction
} from "express";

import { BookingService } from "../services/booking.service";
import { UserRepository } from "../repositories/user.repository";
import { authenticate } from "../middleware/auth.middleware";
import { AppError } from "../utils/app-error";

export function createBookingRouter(
    service: BookingService,
    jwtSecret: string,
    users: UserRepository
): Router {
    const router = Router();

    router.use(authenticate(jwtSecret, users));

    function getUserId(req: Request): string {
        if (!req.user) {
            throw new AppError(
                401,
                "Authentication required"
            );
        }

        return req.user.id;
    }

    router.post(
        "/",
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                const booking = service.create(
                    getUserId(req),
                    req.body
                );

                res.status(201).json(booking);
            } catch (error) {
                next(error);
            }
        }
    );

    router.get(
        "/",
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                const bookings = service.list(
                    getUserId(req)
                );

                res.status(200).json(bookings);
            } catch (error) {
                next(error);
            }
        }
    );

    router.post(
        "/:id/cancel",
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                const booking = service.cancel(
                    getUserId(req),
                    req.params.id
                );

                res.status(200).json(booking);
            } catch (error) {
                next(error);
            }
        }
    );

    return router;
}
```

The booking owner is always obtained from the verified JWT, never from a client-supplied `userId`.

---

## 13. Updated event repository

Replace `backend/src/repositories/event.repository.ts`.

This version retains event search and CRUD, fixes integer validation for seat additions, prevents inventory overflow during future cancellations and handles deletion of events with booking history.

```typescript
import Database from "better-sqlite3";
import { randomUUID } from "node:crypto";

import {
    Event,
    CreateEventInput,
    UpdateEventInput,
    EventFilters
} from "../models/event.model";

import { AppError } from "../utils/app-error";

export class EventRepository {
    constructor(
        private readonly db: Database.Database
    ) {}

    private readonly selectFields = `
        id,
        code,
        name,
        venue,
        category,
        starts_at AS startsAt,
        price,
        available_seats AS availableSeats,
        created_at AS createdAt,
        updated_at AS updatedAt
    `;

    create(input: CreateEventInput): Event {
        const now = new Date().toISOString();

        const event: Event = {
            id: randomUUID(),
            code: input.code,
            name: input.name,
            venue: input.venue,
            category: input.category,
            startsAt: input.startsAt,
            price: input.price,
            availableSeats: input.availableSeats,
            createdAt: now,
            updatedAt: now
        };

        this.db.prepare(`
            INSERT INTO events (
                id,
                code,
                name,
                venue,
                category,
                starts_at,
                price,
                available_seats,
                created_at,
                updated_at
            )
            VALUES (
                @id,
                @code,
                @name,
                @venue,
                @category,
                @startsAt,
                @price,
                @availableSeats,
                @createdAt,
                @updatedAt
            )
        `).run(event);

        return event;
    }

    findById(id: string): Event | undefined {
        return this.db.prepare(`
            SELECT ${this.selectFields}
            FROM events
            WHERE id = ?
        `).get(id) as Event | undefined;
    }

    findByCode(code: string): Event | undefined {
        return this.db.prepare(`
            SELECT ${this.selectFields}
            FROM events
            WHERE code = ?
        `).get(code) as Event | undefined;
    }

    search(filters: EventFilters): Event[] {
        const conditions: string[] = [];
        const params: Array<string | number> = [];

        if (filters.name !== undefined) {
            conditions.push(
                "instr(lower(name), lower(?)) > 0"
            );

            params.push(filters.name);
        }

        if (filters.venue !== undefined) {
            conditions.push(
                "instr(lower(venue), lower(?)) > 0"
            );

            params.push(filters.venue);
        }

        if (filters.category !== undefined) {
            conditions.push("category = ? COLLATE NOCASE");
            params.push(filters.category);
        }

        if (filters.dateFrom !== undefined) {
            conditions.push("starts_at >= ?");
            params.push(filters.dateFrom);
        }

        if (filters.dateTo !== undefined) {
            conditions.push("starts_at <= ?");
            params.push(filters.dateTo);
        }

        if (filters.minPrice !== undefined) {
            conditions.push("price >= ?");
            params.push(filters.minPrice);
        }

        if (filters.maxPrice !== undefined) {
            conditions.push("price <= ?");
            params.push(filters.maxPrice);
        }

        let sql = `
            SELECT ${this.selectFields}
            FROM events
        `;

        if (conditions.length > 0) {
            sql += " WHERE " + conditions.join(" AND ");
        }

        sql += " ORDER BY starts_at ASC, id ASC";

        return this.db.prepare(sql).all(...params) as Event[];
    }

    update(
        id: string,
        input: UpdateEventInput
    ): Event | undefined {
        const fields: string[] = [];
        const params: Array<string | number> = [];

        const columns = {
            code: "code",
            name: "name",
            venue: "venue",
            category: "category",
            startsAt: "starts_at",
            price: "price"
        } as const;

        for (
            const key of Object.keys(columns) as
            Array<keyof UpdateEventInput>
        ) {
            const value = input[key];

            if (value !== undefined) {
                fields.push(`${columns[key]} = ?`);
                params.push(value);
            }
        }

        if (fields.length === 0) {
            return this.findById(id);
        }

        fields.push("updated_at = ?");
        params.push(new Date().toISOString());
        params.push(id);

        const result = this.db.prepare(`
            UPDATE events
            SET ${fields.join(", ")}
            WHERE id = ?
        `).run(...params);

        if (result.changes === 0) {
            return undefined;
        }

        return this.findById(id);
    }

    delete(id: string): boolean {
        const transaction = this.db.transaction(() => {
            const booking = this.db.prepare(`
                SELECT id
                FROM bookings
                WHERE event_id = ?
                LIMIT 1
            `).get(id);

            if (booking) {
                throw new AppError(
                    409,
                    "Cannot delete an event with booking history"
                );
            }

            const result = this.db.prepare(`
                DELETE FROM events
                WHERE id = ?
            `).run(id);

            return result.changes === 1;
        });

        return transaction.immediate();
    }

    addSeats(
        id: string,
        count: number
    ): Event | undefined {
        if (
            !Number.isSafeInteger(count) ||
            count < 1
        ) {
            return undefined;
        }

        const transaction = this.db.transaction(() => {
            const event = this.findById(id);

            if (!event) {
                return undefined;
            }

            const result = this.db.prepare(`
                SELECT COALESCE(SUM(ticket_count), 0)
                    AS bookedSeats
                FROM bookings
                WHERE event_id = ?
                AND status = 'CONFIRMED'
            `).get(id) as { bookedSeats: number };

            const maximumAdditionalSeats =
                Number.MAX_SAFE_INTEGER -
                event.availableSeats -
                result.bookedSeats;

            if (count > maximumAdditionalSeats) {
                return undefined;
            }

            const updated = this.db.prepare(`
                UPDATE events
                SET available_seats = available_seats + ?,
                    updated_at = ?
                WHERE id = ?
            `).run(
                count,
                new Date().toISOString(),
                id
            );

            if (updated.changes !== 1) {
                return undefined;
            }

            return this.findById(id);
        });

        return transaction.immediate();
    }
}
```

The existing `event.service.ts` from Prompt 1 works with this repository without modification.

### Seat inventory example

<box border radius="lg" padding={3} gap={3}>
  {#each [{name:"Initial event",a:10,b:0},{name:"User books 3 tickets",a:7,b:3},{name:"Admin adds 5 seats",a:12,b:3},{name:"User cancels booking",a:15,b:0}] as item}
    <box gap={1}>
      <row>
        **{item.name}**
        <spacer/>
        <caption>{item.a+item.b} total seats</caption>
      </row>
      <row height="26px" gap={0} radius="sm" clip={true}>
        {#if item.a>0}
          <box background="#16a34a" width={`${item.a/(item.a+item.b)*100}%`} align="center" justify="center">
            <text color="#ffffff" weight="medium" size="sm">{item.a}</text>
          </box>
        {/if}
        {#if item.b>0}
          <box background="#64748b" width={`${item.b/(item.a+item.b)*100}%`} align="center" justify="center">
            <text color="#ffffff" weight="medium" size="sm">{item.b}</text>
          </box>
        {/if}
      </row>
    </box>
  {/each}
  <row wrap="wrap">
    <row gap={1}><box background="#16a34a" size="10px" radius="sm"/><caption>Available seats</caption></row>
    <row gap={1}><box background="#64748b" size="10px" radius="sm"/><caption>Booked seats</caption></row>
  </row>
</box>

The fundamental inventory relationship is:

\[
\text{Capacity}=\text{Available seats}+\text{Confirmed tickets}
\]

Booking and cancellation change the distribution of seats, while adding seats increases the total capacity.

---

## 14. Updated event routes, search and add seats

Replace `backend/src/routes/event.routes.ts` because the authentication middleware now requires a user repository.

```typescript
import {
    Router,
    Request,
    Response,
    NextFunction
} from "express";

import { EventService } from "../services/event.service";
import { UserRepository } from "../repositories/user.repository";

import {
    authenticate,
    requireAdmin
} from "../middleware/auth.middleware";

import { AppError } from "../utils/app-error";

function parsePrice(
    value: unknown,
    field: string
): number {
    if (
        typeof value !== "string" ||
        !/^\d+$/.test(value)
    ) {
        throw new AppError(
            400,
            `${field} must be a non-negative whole number`
        );
    }

    const price = Number(value);

    if (!Number.isSafeInteger(price)) {
        throw new AppError(
            400,
            `${field} is out of range`
        );
    }

    return price;
}

export function createEventRouter(
    service: EventService,
    jwtSecret: string,
    users: UserRepository
): Router {
    const router = Router();

    const auth = authenticate(jwtSecret, users);

    router.get(
        "/",
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                const filters: Record<string, unknown> = {};

                const textFields = [
                    "name",
                    "venue",
                    "category",
                    "dateFrom",
                    "dateTo"
                ];

                for (const field of textFields) {
                    if (req.query[field] !== undefined) {
                        filters[field] = req.query[field];
                    }
                }

                if (req.query.minPrice !== undefined) {
                    filters.minPrice = parsePrice(
                        req.query.minPrice,
                        "minPrice"
                    );
                }

                if (req.query.maxPrice !== undefined) {
                    filters.maxPrice = parsePrice(
                        req.query.maxPrice,
                        "maxPrice"
                    );
                }

                const events = service.search(filters);

                res.status(200).json(events);
            } catch (error) {
                next(error);
            }
        }
    );

    router.get(
        "/:id",
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                res.status(200).json(
                    service.getById(req.params.id)
                );
            } catch (error) {
                next(error);
            }
        }
    );

    router.post(
        "/",
        auth,
        requireAdmin,
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                res.status(201).json(
                    service.create(req.body)
                );
            } catch (error) {
                next(error);
            }
        }
    );

    router.patch(
        "/:id",
        auth,
        requireAdmin,
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                res.status(200).json(
                    service.update(req.params.id, req.body)
                );
            } catch (error) {
                next(error);
            }
        }
    );

    router.delete(
        "/:id",
        auth,
        requireAdmin,
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                service.delete(req.params.id);

                res.status(204).send();
            } catch (error) {
                next(error);
            }
        }
    );

    router.post(
        "/:id/seats",
        auth,
        requireAdmin,
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                const event = service.addSeats(
                    req.params.id,
                    req.body?.count
                );

                res.status(200).json(event);
            } catch (error) {
                next(error);
            }
        }
    );

    return router;
}
```

## 15. Updated Express application

Replace `backend/src/app.ts`.

```typescript
import express, { Express } from "express";
import Database from "better-sqlite3";

import { UserRepository } from "./repositories/user.repository";
import { EventRepository } from "./repositories/event.repository";
import { BookingRepository } from "./repositories/booking.repository";

import { AuthService } from "./services/auth.service";
import { EventService } from "./services/event.service";
import { BookingService } from "./services/booking.service";

import { createAuthRouter } from "./routes/auth.routes";
import { createEventRouter } from "./routes/event.routes";
import { createBookingRouter } from "./routes/booking.routes";

import { errorHandler } from "./middleware/error.middleware";

export function createApp(
    db: Database.Database,
    jwtSecret: string
): Express {
    if (!jwtSecret) {
        throw new Error("JWT secret is required");
    }

    const app = express();

    app.disable("x-powered-by");

    app.use(express.json({
        limit: "100kb"
    }));

    const users = new UserRepository(db);
    const events = new EventRepository(db);
    const bookings = new BookingRepository(db);

    const authService = new AuthService(
        users,
        jwtSecret
    );

    const eventService = new EventService(events);

    const bookingService = new BookingService(
        db,
        bookings,
        events
    );

    app.get("/health", (req, res) => {
        res.status(200).json({
            status: "ok"
        });
    });

    app.use(
        "/api/auth",
        createAuthRouter(authService)
    );

    app.use(
        "/api/events",
        createEventRouter(
            eventService,
            jwtSecret,
            users
        )
    );

    app.use(
        "/api/bookings",
        createBookingRouter(
            bookingService,
            jwtSecret,
            users
        )
    );

    app.use((req, res) => {
        res.status(404).json({
            error: "Route not found"
        });
    });

    app.use(errorHandler);

    return app;
}
```

All repositories receive the same database connection. This is essential for booking transactions to include every relevant database operation.

---

## 16. Admin provisioning script

There must not be a public endpoint that allows anyone to create an admin account. Instead, an authorized developer or system operator can create an admin locally.

### `backend/src/scripts/create-admin.ts`

```typescript
import "dotenv/config";

import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

import { createDatabase } from "../config/database";
import { UserRepository } from "../repositories/user.repository";
import { AuthService } from "../services/auth.service";

async function main(): Promise<void> {
    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) {
        throw new Error(
            "JWT_SECRET must contain at least 32 characters"
        );
    }

    const db = createDatabase(
        process.env.DATABASE_PATH ?? "./database.sqlite"
    );

    const terminal = createInterface({
        input: stdin,
        output: stdout
    });

    try {
        const name = await terminal.question("Admin name: ");
        const email = await terminal.question("Admin email: ");

        const password = process.env.ADMIN_PASSWORD;

        if (!password) {
            throw new Error(
                "ADMIN_PASSWORD environment variable is required"
            );
        }

        const users = new UserRepository(db);
        const service = new AuthService(users, secret);

        const admin = await service.createAdmin({
            name,
            email,
            password
        });

        console.log("Admin account created successfully");

        console.log({
            id: admin.id,
            name: admin.name,
            email: admin.email,
            role: admin.role
        });
    } finally {
        terminal.close();
        db.close();
    }
}

main().catch((error: unknown) => {
    console.error(
        error instanceof Error
            ? error.message
            : "Unable to create admin"
    );

    process.exitCode = 1;
});
```

The admin password is provided through an environment variable rather than a command-line argument, and it is never printed or committed to the repository.

## 17. Updated package configuration

Replace `backend/package.json`.

```json
{
  "name": "event-ticket-booking-backend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "admin:create": "tsx src/scripts/create-admin.ts"
  },
  "engines": {
    "node": ">=22"
  },
  "dependencies": {
    "better-sqlite3": "^12.0.0",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "jsonwebtoken": "^9.0.2"
  },
  "devDependencies": {
    "@types/better-sqlite3": "^7.6.12",
    "@types/express": "^4.17.21",
    "@types/jsonwebtoken": "^9.0.7",
    "@types/node": "^22.0.0",
    "@types/supertest": "^6.0.2",
    "@vitest/coverage-v8": "^3.2.0",
    "supertest": "^7.0.0",
    "tsx": "^4.19.0",
    "typescript": "^5.8.0",
    "vitest": "^3.2.0"
  }
}
```

No additional password-hashing dependency is required.

---

## 18. Updated event integration tests

The original event route tests used manually generated JWTs for users who did not exist in the database. Those tests need real account fixtures now that authentication verifies account existence.

Replace `backend/tests/event.routes.test.ts` with the following complete file.

```typescript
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
```

All other test files from Prompt 1 and the RED phase of Prompt 2 remain unchanged.

---

# 19. Complete backend file structure

After combining Prompt 1 and Prompt 2, your backend should have the following structure:

```text
backend/
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── .env.example
├── .gitignore
│
├── src/
│   ├── app.ts
│   ├── server.ts
│   │
│   ├── config/
│   │   └── database.ts
│   │
│   ├── models/
│   │   ├── event.model.ts
│   │   ├── user.model.ts
│   │   └── booking.model.ts
│   │
│   ├── repositories/
│   │   ├── event.repository.ts
│   │   ├── user.repository.ts
│   │   └── booking.repository.ts
│   │
│   ├── services/
│   │   ├── event.service.ts
│   │   ├── auth.service.ts
│   │   └── booking.service.ts
│   │
│   ├── routes/
│   │   ├── event.routes.ts
│   │   ├── auth.routes.ts
│   │   └── booking.routes.ts
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   └── error.middleware.ts
│   │
│   ├── scripts/
│   │   └── create-admin.ts
│   │
│   └── utils/
│       ├── app-error.ts
│       └── password.ts
│
└── tests/
    ├── event.repository.test.ts
    ├── event.service.test.ts
    ├── event.routes.test.ts
    ├── auth.test.ts
    ├── booking.service.test.ts
    ├── booking.routes.test.ts
    ├── database.test.ts
    └── security.test.ts
```

# 20. Installation and execution

### Install dependencies

```bash
cd backend
npm install
```

### Configure environment

If `.env` has not already been created:

```bash
cp .env.example .env
```

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Set `JWT_SECRET` in `.env` to the generated value.

### Run tests and compile

```bash
npm test
npm run build
npm run test:coverage
```

### Create an admin account

For macOS using Zsh:

```bash
read -s "ADMIN_PASSWORD?Enter admin password: "
echo
export ADMIN_PASSWORD
npm run admin:create
unset ADMIN_PASSWORD
```

Enter the admin's name and email when prompted.

### Start the backend

```bash
npm run dev
```

Server URL: `http://localhost:3000`

---

# 21. Complete API reference

| Method | Endpoint | Access |
|---|---|---|
| GET | `/health` | Public |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/events` | Public |
| GET | `/api/events/:id` | Public |
| POST | `/api/events` | Admin |
| PATCH | `/api/events/:id` | Admin |
| DELETE | `/api/events/:id` | Admin |
| POST | `/api/events/:id/seats` | Admin |
| POST | `/api/bookings` | Authenticated |
| GET | `/api/bookings` | Authenticated |
| POST | `/api/bookings/:id/cancel` | Booking owner |

## 22. Manually test the complete workflow

You can execute the following commands sequentially.

### Register a user

```bash
curl -X POST http://localhost:3000/api/auth/register \
-H "Content-Type: application/json" \
-d '{
    "name": "Test User",
    "email": "user@example.com",
    "password": "TestPassword123"
}'
```

Expected status: `201 Created`.

### Login and store the JWT

```bash
export USER_TOKEN=$(curl -fsS \
-X POST http://localhost:3000/api/auth/login \
-H "Content-Type: application/json" \
-d '{
    "email": "user@example.com",
    "password": "TestPassword123"
}' | node -e '
let s="";
process.stdin.on("data", d => s+=d);
process.stdin.on("end", () => {
    console.log(JSON.parse(s).token);
});
')
```

### Login as admin

This command asks for the credentials of the admin account created earlier.

```bash
read "ADMIN_EMAIL?Admin email: "
read -s "ADMIN_PASSWORD?Admin password: "
echo

export ADMIN_TOKEN=$(node -e '
console.log(JSON.stringify({
    email: process.argv[1],
    password: process.argv[2]
}));
' "$ADMIN_EMAIL" "$ADMIN_PASSWORD" | curl -fsS \
-X POST http://localhost:3000/api/auth/login \
-H "Content-Type: application/json" \
--data-binary @- | node -e '
let s="";
process.stdin.on("data",d=>s+=d);
process.stdin.on("end",()=>{
    console.log(JSON.parse(s).token);
});
')

unset ADMIN_PASSWORD
```

Use these sample commands only in local development.

### Create an event

```bash
export EVENT_ID=$(curl -fsS \
-X POST http://localhost:3000/api/events \
-H "Authorization: Bearer $ADMIN_TOKEN" \
-H "Content-Type: application/json" \
-d '{
    "code": "MUSIC101",
    "name": "Music Festival",
    "venue": "Delhi",
    "category": "Music",
    "startsAt": "2099-06-15T10:00:00Z",
    "price": 50000,
    "availableSeats": 100
}' | node -e '
let s="";
process.stdin.on("data",d=>s+=d);
process.stdin.on("end",()=>{
    console.log(JSON.parse(s).id);
});
')
```

### Book three tickets

```bash
export BOOKING_ID=$(curl -fsS \
-X POST http://localhost:3000/api/bookings \
-H "Authorization: Bearer $USER_TOKEN" \
-H "Content-Type: application/json" \
-d "{\"eventId\":\"$EVENT_ID\",\"ticketCount\":3}" \
| node -e '
let s="";
process.stdin.on("data",d=>s+=d);
process.stdin.on("end",()=>{
    console.log(JSON.parse(s).id);
});
')
```

Expected booking state:

| Field | Value |
|---|---|
| Ticket count | 3 |
| Total price | ₹1,500 |
| Stored total price | 150000 paise |
| Booking status | CONFIRMED |
| Remaining seats | 97 |

### Add 20 seats as admin

```bash
curl -X POST \
"http://localhost:3000/api/events/$EVENT_ID/seats" \
-H "Authorization: Bearer $ADMIN_TOKEN" \
-H "Content-Type: application/json" \
-d '{"count":20}'
```

Expected available seats: `117`.

### Cancel the booking

```bash
curl -X POST \
"http://localhost:3000/api/bookings/$BOOKING_ID/cancel" \
-H "Authorization: Bearer $USER_TOKEN"
```

Expected booking status: `CANCELLED`.

Expected available seats: `120`.

### Attempt to cancel again

```bash
curl -i -X POST \
"http://localhost:3000/api/bookings/$BOOKING_ID/cancel" \
-H "Authorization: Bearer $USER_TOKEN"
```

Expected status: `409 Conflict`.

```json
{
  "error": "Booking already cancelled"
}
```

### List the user's bookings

```bash
curl http://localhost:3000/api/bookings \
-H "Authorization: Bearer $USER_TOKEN"
```

### Search events

```bash
curl -G http://localhost:3000/api/events \
--data-urlencode "name=music" \
--data-urlencode "venue=Delhi" \
--data-urlencode "category=Music" \
--data-urlencode "minPrice=10000" \
--data-urlencode "maxPrice=100000" \
--data-urlencode "dateFrom=2099-06-01T00:00:00Z" \
--data-urlencode "dateTo=2099-06-30T23:59:59Z"
```

---

# 23. HTTP error handling reference

| Status | Meaning in this application |
|---|---|
| 200 | Successful retrieval, update, cancellation or login |
| 201 | User, event or booking created |
| 204 | Event deleted |
| 400 | Invalid request or ticket quantity |
| 401 | Missing, invalid or expired JWT; invalid credentials |
| 403 | Unauthorized role or booking ownership violation |
| 404 | Event or booking not found |
| 409 | Duplicate code, duplicate email, insufficient seats, past event or repeated cancellation |
| 413 | Request body too large |
| 500 | Unexpected internal server error |

# 24. Final requirement checklist

<card gap={2}>
  {#each ["Unique event codes on creation and update","Admin-only event creation, update and deletion","Search by name, venue, category, date and price","Admin-only seat additions","User registration and password hashing","JWT login and authentication middleware","Admin authorization guard","Positive integer ticket validation","Available seat validation","Past event booking prevention","Invalid bookings leave seats unchanged","Booking price snapshot","Booking datetime, user, event and status","Owner-only cancellation","Cancellation before event starts","Prevention of repeated cancellation","Transactional seat restoration","User-specific booking history","SQLite foreign keys and constraints","Transaction rollback tests","Overlapping HTTP request tests"] as item}
    <row align="center" gap={2}>
      <icon name="check-circle-filled" color="success" size="sm"/>
      <text>{item}</text>
    </row>
  {/each}
  <divider/>
  <row align="start">
    <icon name="alert-circle" color="warning"/>
    <box flex={1} gap={1}>
      **Execution verification pending**
      <caption>Implementation and tests are provided, but the test suite has not been executed.</caption>
    </box>
  </row>
</card>

## 25. Git commit

After successfully running the tests and TypeScript compilation:

```bash
git add .
git commit -m "feat: implement authentication and transactional ticket booking with cancellation"
```

## Completion status

| Component | Status |
|---|---|
| Prompt 1 — Event backend | <text color="success">Code complete</text> |
| Prompt 2 — Remaining backend | <text color="success">Code complete</text> |
| Database schema | <text color="success">Provided</text> |
| Automated tests | <text color="success">Written</text> |
| Test execution | <text color="warning">Not verified</text> |
| TypeScript compilation | <text color="warning">Not verified</text> |
| Frontend | Not started |

**Prompt 2 is now complete at the source-code level.**

For transparency, I have not executed the Node.js test suite or compilation, so I cannot claim that every test passes. The overlapping HTTP tests also do not independently demonstrate concurrency across separate server processes. Other production enhancements, such as login rate limiting, refresh tokens, versioned database migrations and deployment hardening, remain outside the requested scope.

The next stage is the React + Tailwind frontend, consuming these backend endpoints.

---

## assistant

## 7. Authentication service

### `backend/src/services/auth.service.ts`

```typescript
import jwt from "jsonwebtoken";
import { randomBytes } from "node:crypto";

import { UserRepository } from "../repositories/user.repository";

import {
    PublicUser,
    UserRole,
    RegisterInput,
    LoginResult,
    toPublicUser
} from "../models/user.model";

import {
    hashPassword,
    verifyPassword
} from "../utils/password";

import { AppError } from "../utils/app-error";

export class AuthService {
    private readonly dummyHash =
        `scrypt:${randomBytes(16).toString("hex")}:${randomBytes(64).toString("hex")}`;

    constructor(
        private readonly repository: UserRepository,
        private readonly jwtSecret: string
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

    private validateName(value: unknown): string {
        if (
            typeof value !== "string" ||
            value.trim().length === 0 ||
            value.trim().length > 100
        ) {
            throw new AppError(400, "Invalid name");
        }

        return value.trim();
    }

    private validateEmail(value: unknown): string {
        if (typeof value !== "string") {
            throw new AppError(400, "Invalid email");
        }

        const email = value.trim().toLowerCase();

        if (
            email.length > 254 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {
            throw new AppError(400, "Invalid email");
        }

        return email;
    }

    private validatePassword(value: unknown): string {
        if (
            typeof value !== "string" ||
            value.length < 8 ||
            value.length > 128
        ) {
            throw new AppError(
                400,
                "Password must contain 8 to 128 characters"
            );
        }

        return value;
    }

    private validateRegistration(
        input: unknown
    ): RegisterInput {
        const data = this.requireObject(input);

        if ("role" in data) {
            throw new AppError(
                400,
                "Role cannot be supplied during registration"
            );
        }

        return {
            name: this.validateName(data.name),
            email: this.validateEmail(data.email),
            password: this.validatePassword(data.password)
        };
    }

    private async createAccount(
        input: unknown,
        role: UserRole
    ): Promise<PublicUser> {
        const data = this.validateRegistration(input);

        if (this.repository.findByEmail(data.email)) {
            throw new AppError(409, "Email already registered");
        }

        const passwordHash = await hashPassword(data.password);

        try {
            const user = this.repository.create({
                name: data.name,
                email: data.email,
                passwordHash,
                role
            });

            return toPublicUser(user);
        } catch (error) {
            if (
                typeof error === "object" &&
                error !== null &&
                "code" in error &&
                error.code === "SQLITE_CONSTRAINT_UNIQUE"
            ) {
                throw new AppError(
                    409,
                    "Email already registered"
                );
            }

            throw error;
        }
    }

    async register(input: unknown): Promise<PublicUser> {
        return this.createAccount(input, "USER");
    }

    async createAdmin(input: unknown): Promise<PublicUser> {
        return this.createAccount(input, "ADMIN");
    }

    async login(input: unknown): Promise<LoginResult> {
        const data = this.requireObject(input);

        const email = this.validateEmail(data.email);

        if (
            typeof data.password !== "string" ||
            data.password.length === 0 ||
            data.password.length > 128
        ) {
            throw new AppError(400, "Invalid password");
        }

        const password = data.password;
        const user = this.repository.findByEmail(email);

        const valid = await verifyPassword(
            password,
            user?.passwordHash ?? this.dummyHash
        );

        if (!user || !valid) {
            throw new AppError(
                401,
                "Invalid email or password"
            );
        }

        const token = jwt.sign(
            {
                sub: user.id,
                role: user.role
            },
            this.jwtSecret,
            {
                algorithm: "HS256",
                expiresIn: "1h"
            }
        );

        return {
            token,
            user: toPublicUser(user)
        };
    }
}
```

### Authentication flow

<box border radius="lg" padding={3} gap={2}>
  <box border radius="md" padding={2} align="center">
    POST /api/auth/login
    <caption>Email and password</caption>
  </box>
  <row justify="center"><icon name="arrow-down" color="secondary"/></row>
  <box border radius="md" padding={2} align="center">
    Find user in SQLite
  </box>
  <row justify="center"><icon name="arrow-down" color="secondary"/></row>
  <box border radius="md" padding={2} align="center">
    Verify password hash
  </box>
  <grid columns={2} gap={2}>
    <grid-item>
      <col align="center">
        <caption>Invalid</caption>
        <icon name="arrow-down" color="secondary"/>
        <box border radius="md" padding={2} width="100%">
          <text color="danger" textAlign="center">401 Unauthorized</text>
        </box>
      </col>
    </grid-item>
    <grid-item>
      <col align="center">
        <caption>Valid</caption>
        <icon name="arrow-down" color="secondary"/>
        <box border radius="md" padding={2} width="100%">
          <text color="success" textAlign="center">Generate JWT</text>
          <caption>Contains user ID, role and expiry</caption>
        </box>
      </col>
    </grid-item>
  </grid>
</box>

Public registration always creates a regular user. The client cannot choose its own role.

---

## 8. Booking service

This is the most important part of the backend because it maintains consistency between ticket availability and booking records.

### `backend/src/services/booking.service.ts`

```typescript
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
```

### How the booking transaction works

{@body const [available,setAvailable] = DIL.useState(10)}
{@body const [count,setCount] = DIL.useState("3")}
{@body const [failed,setFailed] = DIL.useState(false)}
{@body const qty=Number(count)}
{@body const valid=Number.isSafeInteger(qty)&&qty>=1&&qty<=available}
<card gap={3}>
  <title>Interactive booking transaction</title>
  <grid columns={2}>
    <grid-item>
      <caption>Initial available seats</caption>
      <title size="2xl" tabularNums={true}>{available}</title>
      <slider min={0} max={20} step={1} value={available} onChange={setAvailable}/>
    </grid-item>
    <grid-item>
      <label>Requested tickets</label>
      <input inputType="number" value={count} onChange={setCount}/>
    </grid-item>
  </grid>
  <checkbox checked={failed} onChange={setFailed}>Simulate booking insertion failure</checkbox>
  <divider/>
  <box gap={2}>
    <row>
      <text color="secondary">1. Validate ticket quantity</text>
      <spacer/>
      <text color={valid?"success":"danger"} weight="medium">{valid?"Passed":"Rejected"}</text>
    </row>
    <row>
      <text color="secondary">2. Deduct seats inside transaction</text>
      <spacer/>
      <text weight="medium">{valid?available-qty:available} seats</text>
    </row>
    <row>
      <text color="secondary">3. Insert booking</text>
      <spacer/>
      <text color={!valid?"secondary":failed?"danger":"success"} weight="medium">{!valid?"Skipped":failed?"Failed":"Successful"}</text>
    </row>
    <row>
      <text color="secondary">4. Transaction result</text>
      <spacer/>
      <text weight="medium">{!valid?"Rejected":failed?"ROLLBACK":"COMMIT"}</text>
    </row>
  </box>
  <divider/>
  <grid columns={2}>
    <grid-item>
      <caption>Final available seats</caption>
      <title size="2xl" tabularNums={true}>{valid&&!failed?available-qty:available}</title>
    </grid-item>
    <grid-item>
      <caption>Booking records created</caption>
      <title size="2xl">{valid&&!failed?1:0}</title>
    </grid-item>
  </grid>
</card>

`transaction.immediate()` starts an immediate SQLite transaction. It acquires the write reservation before reading the event's availability, preventing competing writers from making conflicting booking decisions.

If any operation throws an error, SQLite rolls back the entire transaction.

---



---

## assistant

## 9. Additional regression tests for integration

Now that real user accounts exist, JWT verification should also check whether the account still exists and whether its current role matches the token.

There is also an edge case in seat management: an administrator should not be able to add so many seats that subsequent cancellation causes an integer overflow.

Write these additional tests before replacing the authentication middleware and event repository.

### `backend/tests/security.test.ts`

```typescript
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
            .post(`/api/events/${created.id}/seats`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ count: 1 });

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
```

## 10. JWT authentication middleware and admin guard

Replace `backend/src/middleware/auth.middleware.ts`.

```typescript
import {
    Request,
    Response,
    NextFunction
} from "express";

import jwt from "jsonwebtoken";

import { UserRepository } from "../repositories/user.repository";
import { UserRole } from "../models/user.model";
import { AppError } from "../utils/app-error";

export interface AuthUser {
    id: string;
    role: UserRole;
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
        }
    }
}

export function authenticate(
    secret: string,
    users: UserRepository
) {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ): void => {
        const header = req.headers.authorization;

        if (!header) {
            next(new AppError(
                401,
                "Authentication required"
            ));
            return;
        }

        const match = /^Bearer (\S+)$/i.exec(header);

        if (!match) {
            next(new AppError(
                401,
                "Invalid authorization header"
            ));
            return;
        }

        let payload: jwt.JwtPayload | string;

        try {
            payload = jwt.verify(
                match[1],
                secret,
                { algorithms: ["HS256"] }
            );
        } catch {
            next(new AppError(
                401,
                "Invalid or expired token"
            ));
            return;
        }

        if (
            typeof payload === "string" ||
            typeof payload.sub !== "string" ||
            payload.sub.trim().length === 0 ||
            typeof payload.exp !== "number" ||
            (
                payload.role !== "ADMIN" &&
                payload.role !== "USER"
            )
        ) {
            next(new AppError(
                401,
                "Invalid token claims"
            ));
            return;
        }

        try {
            const user = users.findById(payload.sub);

            if (!user || user.role !== payload.role) {
                next(new AppError(
                    401,
                    "Invalid account or token claims"
                ));
                return;
            }

            req.user = {
                id: user.id,
                role: user.role
            };

            next();
        } catch (error) {
            next(error);
        }
    };
}

export function requireAdmin(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    if (!req.user) {
        next(new AppError(
            401,
            "Authentication required"
        ));
        return;
    }

    if (req.user.role !== "ADMIN") {
        next(new AppError(
            403,
            "Admin access required"
        ));
        return;
    }

    next();
}
```

The middleware now checks the signature, algorithm, expiry, account existence and current account role.

The admin guard only runs after successful authentication.

---

## 11. Authentication routes

### `backend/src/routes/auth.routes.ts`

```typescript
import {
    Router,
    Request,
    Response,
    NextFunction
} from "express";

import { AuthService } from "../services/auth.service";

export function createAuthRouter(
    service: AuthService
): Router {
    const router = Router();

    router.post(
        "/register",
        async (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                const user = await service.register(req.body);

                res.status(201).json(user);
            } catch (error) {
                next(error);
            }
        }
    );

    router.post(
        "/login",
        async (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                const result = await service.login(req.body);

                res.status(200).json(result);
            } catch (error) {
                next(error);
            }
        }
    );

    return router;
}
```

## 12. Booking routes

### `backend/src/routes/booking.routes.ts`

```typescript
import {
    Router,
    Request,
    Response,
    NextFunction
} from "express";

import { BookingService } from "../services/booking.service";
import { UserRepository } from "../repositories/user.repository";
import { authenticate } from "../middleware/auth.middleware";
import { AppError } from "../utils/app-error";

export function createBookingRouter(
    service: BookingService,
    jwtSecret: string,
    users: UserRepository
): Router {
    const router = Router();

    router.use(authenticate(jwtSecret, users));

    function getUserId(req: Request): string {
        if (!req.user) {
            throw new AppError(
                401,
                "Authentication required"
            );
        }

        return req.user.id;
    }

    router.post(
        "/",
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                const booking = service.create(
                    getUserId(req),
                    req.body
                );

                res.status(201).json(booking);
            } catch (error) {
                next(error);
            }
        }
    );

    router.get(
        "/",
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                const bookings = service.list(
                    getUserId(req)
                );

                res.status(200).json(bookings);
            } catch (error) {
                next(error);
            }
        }
    );

    router.post(
        "/:id/cancel",
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                const booking = service.cancel(
                    getUserId(req),
                    req.params.id
                );

                res.status(200).json(booking);
            } catch (error) {
                next(error);
            }
        }
    );

    return router;
}
```

The booking owner is always obtained from the verified JWT, never from a client-supplied `userId`.

---



---

## assistant

## 13. Updated event repository

Replace `backend/src/repositories/event.repository.ts`.

This version retains event search and CRUD, fixes integer validation for seat additions, prevents inventory overflow during future cancellations and handles deletion of events with booking history.

```typescript
import Database from "better-sqlite3";
import { randomUUID } from "node:crypto";

import {
    Event,
    CreateEventInput,
    UpdateEventInput,
    EventFilters
} from "../models/event.model";

import { AppError } from "../utils/app-error";

export class EventRepository {
    constructor(
        private readonly db: Database.Database
    ) {}

    private readonly selectFields = `
        id,
        code,
        name,
        venue,
        category,
        starts_at AS startsAt,
        price,
        available_seats AS availableSeats,
        created_at AS createdAt,
        updated_at AS updatedAt
    `;

    create(input: CreateEventInput): Event {
        const now = new Date().toISOString();

        const event: Event = {
            id: randomUUID(),
            code: input.code,
            name: input.name,
            venue: input.venue,
            category: input.category,
            startsAt: input.startsAt,
            price: input.price,
            availableSeats: input.availableSeats,
            createdAt: now,
            updatedAt: now
        };

        this.db.prepare(`
            INSERT INTO events (
                id,
                code,
                name,
                venue,
                category,
                starts_at,
                price,
                available_seats,
                created_at,
                updated_at
            )
            VALUES (
                @id,
                @code,
                @name,
                @venue,
                @category,
                @startsAt,
                @price,
                @availableSeats,
                @createdAt,
                @updatedAt
            )
        `).run(event);

        return event;
    }

    findById(id: string): Event | undefined {
        return this.db.prepare(`
            SELECT ${this.selectFields}
            FROM events
            WHERE id = ?
        `).get(id) as Event | undefined;
    }

    findByCode(code: string): Event | undefined {
        return this.db.prepare(`
            SELECT ${this.selectFields}
            FROM events
            WHERE code = ?
        `).get(code) as Event | undefined;
    }

    search(filters: EventFilters): Event[] {
        const conditions: string[] = [];
        const params: Array<string | number> = [];

        if (filters.name !== undefined) {
            conditions.push(
                "instr(lower(name), lower(?)) > 0"
            );

            params.push(filters.name);
        }

        if (filters.venue !== undefined) {
            conditions.push(
                "instr(lower(venue), lower(?)) > 0"
            );

            params.push(filters.venue);
        }

        if (filters.category !== undefined) {
            conditions.push("category = ? COLLATE NOCASE");
            params.push(filters.category);
        }

        if (filters.dateFrom !== undefined) {
            conditions.push("starts_at >= ?");
            params.push(filters.dateFrom);
        }

        if (filters.dateTo !== undefined) {
            conditions.push("starts_at <= ?");
            params.push(filters.dateTo);
        }

        if (filters.minPrice !== undefined) {
            conditions.push("price >= ?");
            params.push(filters.minPrice);
        }

        if (filters.maxPrice !== undefined) {
            conditions.push("price <= ?");
            params.push(filters.maxPrice);
        }

        let sql = `
            SELECT ${this.selectFields}
            FROM events
        `;

        if (conditions.length > 0) {
            sql += " WHERE " + conditions.join(" AND ");
        }

        sql += " ORDER BY starts_at ASC, id ASC";

        return this.db.prepare(sql).all(...params) as Event[];
    }

    update(
        id: string,
        input: UpdateEventInput
    ): Event | undefined {
        const fields: string[] = [];
        const params: Array<string | number> = [];

        const columns = {
            code: "code",
            name: "name",
            venue: "venue",
            category: "category",
            startsAt: "starts_at",
            price: "price"
        } as const;

        for (
            const key of Object.keys(columns) as
            Array<keyof UpdateEventInput>
        ) {
            const value = input[key];

            if (value !== undefined) {
                fields.push(`${columns[key]} = ?`);
                params.push(value);
            }
        }

        if (fields.length === 0) {
            return this.findById(id);
        }

        fields.push("updated_at = ?");
        params.push(new Date().toISOString());
        params.push(id);

        const result = this.db.prepare(`
            UPDATE events
            SET ${fields.join(", ")}
            WHERE id = ?
        `).run(...params);

        if (result.changes === 0) {
            return undefined;
        }

        return this.findById(id);
    }

    delete(id: string): boolean {
        const transaction = this.db.transaction(() => {
            const booking = this.db.prepare(`
                SELECT id
                FROM bookings
                WHERE event_id = ?
                LIMIT 1
            `).get(id);

            if (booking) {
                throw new AppError(
                    409,
                    "Cannot delete an event with booking history"
                );
            }

            const result = this.db.prepare(`
                DELETE FROM events
                WHERE id = ?
            `).run(id);

            return result.changes === 1;
        });

        return transaction.immediate();
    }

    addSeats(
        id: string,
        count: number
    ): Event | undefined {
        if (
            !Number.isSafeInteger(count) ||
            count < 1
        ) {
            return undefined;
        }

        const transaction = this.db.transaction(() => {
            const event = this.findById(id);

            if (!event) {
                return undefined;
            }

            const result = this.db.prepare(`
                SELECT COALESCE(SUM(ticket_count), 0)
                    AS bookedSeats
                FROM bookings
                WHERE event_id = ?
                AND status = 'CONFIRMED'
            `).get(id) as { bookedSeats: number };

            const maximumAdditionalSeats =
                Number.MAX_SAFE_INTEGER -
                event.availableSeats -
                result.bookedSeats;

            if (count > maximumAdditionalSeats) {
                return undefined;
            }

            const updated = this.db.prepare(`
                UPDATE events
                SET available_seats = available_seats + ?,
                    updated_at = ?
                WHERE id = ?
            `).run(
                count,
                new Date().toISOString(),
                id
            );

            if (updated.changes !== 1) {
                return undefined;
            }

            return this.findById(id);
        });

        return transaction.immediate();
    }
}
```

The existing `event.service.ts` from Prompt 1 works with this repository without modification.

### Seat inventory example

<box border radius="lg" padding={3} gap={3}>
  {#each [{name:"Initial event",a:10,b:0},{name:"User books 3 tickets",a:7,b:3},{name:"Admin adds 5 seats",a:12,b:3},{name:"User cancels booking",a:15,b:0}] as item}
    <box gap={1}>
      <row>
        **{item.name}**
        <spacer/>
        <caption>{item.a+item.b} total seats</caption>
      </row>
      <row height="26px" gap={0} radius="sm" clip={true}>
        {#if item.a>0}
          <box background="#16a34a" width={`${item.a/(item.a+item.b)*100}%`} align="center" justify="center">
            <text color="#ffffff" weight="medium" size="sm">{item.a}</text>
          </box>
        {/if}
        {#if item.b>0}
          <box background="#64748b" width={`${item.b/(item.a+item.b)*100}%`} align="center" justify="center">
            <text color="#ffffff" weight="medium" size="sm">{item.b}</text>
          </box>
        {/if}
      </row>
    </box>
  {/each}
  <row wrap="wrap">
    <row gap={1}><box background="#16a34a" size="10px" radius="sm"/><caption>Available seats</caption></row>
    <row gap={1}><box background="#64748b" size="10px" radius="sm"/><caption>Booked seats</caption></row>
  </row>
</box>

The fundamental inventory relationship is:

\[
\text{Capacity}=\text{Available seats}+\text{Confirmed tickets}
\]

Booking and cancellation change the distribution of seats, while adding seats increases the total capacity.

---

## 14. Updated event routes, search and add seats

Replace `backend/src/routes/event.routes.ts` because the authentication middleware now requires a user repository.

```typescript
import {
    Router,
    Request,
    Response,
    NextFunction
} from "express";

import { EventService } from "../services/event.service";
import { UserRepository } from "../repositories/user.repository";

import {
    authenticate,
    requireAdmin
} from "../middleware/auth.middleware";

import { AppError } from "../utils/app-error";

function parsePrice(
    value: unknown,
    field: string
): number {
    if (
        typeof value !== "string" ||
        !/^\d+$/.test(value)
    ) {
        throw new AppError(
            400,
            `${field} must be a non-negative whole number`
        );
    }

    const price = Number(value);

    if (!Number.isSafeInteger(price)) {
        throw new AppError(
            400,
            `${field} is out of range`
        );
    }

    return price;
}

export function createEventRouter(
    service: EventService,
    jwtSecret: string,
    users: UserRepository
): Router {
    const router = Router();

    const auth = authenticate(jwtSecret, users);

    router.get(
        "/",
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                const filters: Record<string, unknown> = {};

                const textFields = [
                    "name",
                    "venue",
                    "category",
                    "dateFrom",
                    "dateTo"
                ];

                for (const field of textFields) {
                    if (req.query[field] !== undefined) {
                        filters[field] = req.query[field];
                    }
                }

                if (req.query.minPrice !== undefined) {
                    filters.minPrice = parsePrice(
                        req.query.minPrice,
                        "minPrice"
                    );
                }

                if (req.query.maxPrice !== undefined) {
                    filters.maxPrice = parsePrice(
                        req.query.maxPrice,
                        "maxPrice"
                    );
                }

                const events = service.search(filters);

                res.status(200).json(events);
            } catch (error) {
                next(error);
            }
        }
    );

    router.get(
        "/:id",
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                res.status(200).json(
                    service.getById(req.params.id)
                );
            } catch (error) {
                next(error);
            }
        }
    );

    router.post(
        "/",
        auth,
        requireAdmin,
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                res.status(201).json(
                    service.create(req.body)
                );
            } catch (error) {
                next(error);
            }
        }
    );

    router.patch(
        "/:id",
        auth,
        requireAdmin,
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                res.status(200).json(
                    service.update(req.params.id, req.body)
                );
            } catch (error) {
                next(error);
            }
        }
    );

    router.delete(
        "/:id",
        auth,
        requireAdmin,
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                service.delete(req.params.id);

                res.status(204).send();
            } catch (error) {
                next(error);
            }
        }
    );

    router.post(
        "/:id/seats",
        auth,
        requireAdmin,
        (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            try {
                const event = service.addSeats(
                    req.params.id,
                    req.body?.count
                );

                res.status(200).json(event);
            } catch (error) {
                next(error);
            }
        }
    );

    return router;
}
```

## 15. Updated Express application

Replace `backend/src/app.ts`.

```typescript
import express, { Express } from "express";
import Database from "better-sqlite3";

import { UserRepository } from "./repositories/user.repository";
import { EventRepository } from "./repositories/event.repository";
import { BookingRepository } from "./repositories/booking.repository";

import { AuthService } from "./services/auth.service";
import { EventService } from "./services/event.service";
import { BookingService } from "./services/booking.service";

import { createAuthRouter } from "./routes/auth.routes";
import { createEventRouter } from "./routes/event.routes";
import { createBookingRouter } from "./routes/booking.routes";

import { errorHandler } from "./middleware/error.middleware";

export function createApp(
    db: Database.Database,
    jwtSecret: string
): Express {
    if (!jwtSecret) {
        throw new Error("JWT secret is required");
    }

    const app = express();

    app.disable("x-powered-by");

    app.use(express.json({
        limit: "100kb"
    }));

    const users = new UserRepository(db);
    const events = new EventRepository(db);
    const bookings = new BookingRepository(db);

    const authService = new AuthService(
        users,
        jwtSecret
    );

    const eventService = new EventService(events);

    const bookingService = new BookingService(
        db,
        bookings,
        events
    );

    app.get("/health", (req, res) => {
        res.status(200).json({
            status: "ok"
        });
    });

    app.use(
        "/api/auth",
        createAuthRouter(authService)
    );

    app.use(
        "/api/events",
        createEventRouter(
            eventService,
            jwtSecret,
            users
        )
    );

    app.use(
        "/api/bookings",
        createBookingRouter(
            bookingService,
            jwtSecret,
            users
        )
    );

    app.use((req, res) => {
        res.status(404).json({
            error: "Route not found"
        });
    });

    app.use(errorHandler);

    return app;
}
```

All repositories receive the same database connection. This is essential for booking transactions to include every relevant database operation.

---



---

## assistant

## 16. Admin provisioning script

There must not be a public endpoint that allows anyone to create an admin account. Instead, an authorized developer or system operator can create an admin locally.

### `backend/src/scripts/create-admin.ts`

```typescript
import "dotenv/config";

import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

import { createDatabase } from "../config/database";
import { UserRepository } from "../repositories/user.repository";
import { AuthService } from "../services/auth.service";

async function main(): Promise<void> {
    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) {
        throw new Error(
            "JWT_SECRET must contain at least 32 characters"
        );
    }

    const db = createDatabase(
        process.env.DATABASE_PATH ?? "./database.sqlite"
    );

    const terminal = createInterface({
        input: stdin,
        output: stdout
    });

    try {
        const name = await terminal.question("Admin name: ");
        const email = await terminal.question("Admin email: ");

        const password = process.env.ADMIN_PASSWORD;

        if (!password) {
            throw new Error(
                "ADMIN_PASSWORD environment variable is required"
            );
        }

        const users = new UserRepository(db);
        const service = new AuthService(users, secret);

        const admin = await service.createAdmin({
            name,
            email,
            password
        });

        console.log("Admin account created successfully");

        console.log({
            id: admin.id,
            name: admin.name,
            email: admin.email,
            role: admin.role
        });
    } finally {
        terminal.close();
        db.close();
    }
}

main().catch((error: unknown) => {
    console.error(
        error instanceof Error
            ? error.message
            : "Unable to create admin"
    );

    process.exitCode = 1;
});
```

The admin password is provided through an environment variable rather than a command-line argument, and it is never printed or committed to the repository.

## 17. Updated package configuration

Replace `backend/package.json`.

```json
{
  "name": "event-ticket-booking-backend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "admin:create": "tsx src/scripts/create-admin.ts"
  },
  "engines": {
    "node": ">=22"
  },
  "dependencies": {
    "better-sqlite3": "^12.0.0",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "jsonwebtoken": "^9.0.2"
  },
  "devDependencies": {
    "@types/better-sqlite3": "^7.6.12",
    "@types/express": "^4.17.21",
    "@types/jsonwebtoken": "^9.0.7",
    "@types/node": "^22.0.0",
    "@types/supertest": "^6.0.2",
    "@vitest/coverage-v8": "^3.2.0",
    "supertest": "^7.0.0",
    "tsx": "^4.19.0",
    "typescript": "^5.8.0",
    "vitest": "^3.2.0"
  }
}
```

No additional password-hashing dependency is required.

---

## 18. Updated event integration tests

The original event route tests used manually generated JWTs for users who did not exist in the database. Those tests need real account fixtures now that authentication verifies account existence.

Replace `backend/tests/event.routes.test.ts` with the following complete file.

```typescript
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
```

All other test files from Prompt 1 and the RED phase of Prompt 2 remain unchanged.

---



---

## assistant

# 19. Complete backend file structure

After combining Prompt 1 and Prompt 2, your backend should have the following structure:

```text
backend/
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── .env.example
├── .gitignore
│
├── src/
│   ├── app.ts
│   ├── server.ts
│   │
│   ├── config/
│   │   └── database.ts
│   │
│   ├── models/
│   │   ├── event.model.ts
│   │   ├── user.model.ts
│   │   └── booking.model.ts
│   │
│   ├── repositories/
│   │   ├── event.repository.ts
│   │   ├── user.repository.ts
│   │   └── booking.repository.ts
│   │
│   ├── services/
│   │   ├── event.service.ts
│   │   ├── auth.service.ts
│   │   └── booking.service.ts
│   │
│   ├── routes/
│   │   ├── event.routes.ts
│   │   ├── auth.routes.ts
│   │   └── booking.routes.ts
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   └── error.middleware.ts
│   │
│   ├── scripts/
│   │   └── create-admin.ts
│   │
│   └── utils/
│       ├── app-error.ts
│       └── password.ts
│
└── tests/
    ├── event.repository.test.ts
    ├── event.service.test.ts
    ├── event.routes.test.ts
    ├── auth.test.ts
    ├── booking.service.test.ts
    ├── booking.routes.test.ts
    ├── database.test.ts
    └── security.test.ts
```

# 20. Installation and execution

### Install dependencies

```bash
cd backend
npm install
```

### Configure environment

If `.env` has not already been created:

```bash
cp .env.example .env
```

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Set `JWT_SECRET` in `.env` to the generated value.

### Run tests and compile

```bash
npm test
npm run build
npm run test:coverage
```

### Create an admin account

For macOS using Zsh:

```bash
read -s "ADMIN_PASSWORD?Enter admin password: "
echo
export ADMIN_PASSWORD
npm run admin:create
unset ADMIN_PASSWORD
```

Enter the admin's name and email when prompted.

### Start the backend

```bash
npm run dev
```

Server URL: `http://localhost:3000`

---

# 21. Complete API reference

| Method | Endpoint | Access |
|---|---|---|
| GET | `/health` | Public |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/events` | Public |
| GET | `/api/events/:id` | Public |
| POST | `/api/events` | Admin |
| PATCH | `/api/events/:id` | Admin |
| DELETE | `/api/events/:id` | Admin |
| POST | `/api/events/:id/seats` | Admin |
| POST | `/api/bookings` | Authenticated |
| GET | `/api/bookings` | Authenticated |
| POST | `/api/bookings/:id/cancel` | Booking owner |

## 22. Manually test the complete workflow

You can execute the following commands sequentially.

### Register a user

```bash
curl -X POST http://localhost:3000/api/auth/register \
-H "Content-Type: application/json" \
-d '{
    "name": "Test User",
    "email": "user@example.com",
    "password": "TestPassword123"
}'
```

Expected status: `201 Created`.

### Login and store the JWT

```bash
export USER_TOKEN=$(curl -fsS \
-X POST http://localhost:3000/api/auth/login \
-H "Content-Type: application/json" \
-d '{
    "email": "user@example.com",
    "password": "TestPassword123"
}' | node -e '
let s="";
process.stdin.on("data", d => s+=d);
process.stdin.on("end", () => {
    console.log(JSON.parse(s).token);
});
')
```

### Login as admin

This command asks for the credentials of the admin account created earlier.

```bash
read "ADMIN_EMAIL?Admin email: "
read -s "ADMIN_PASSWORD?Admin password: "
echo

export ADMIN_TOKEN=$(node -e '
console.log(JSON.stringify({
    email: process.argv[1],
    password: process.argv[2]
}));
' "$ADMIN_EMAIL" "$ADMIN_PASSWORD" | curl -fsS \
-X POST http://localhost:3000/api/auth/login \
-H "Content-Type: application/json" \
--data-binary @- | node -e '
let s="";
process.stdin.on("data",d=>s+=d);
process.stdin.on("end",()=>{
    console.log(JSON.parse(s).token);
});
')

unset ADMIN_PASSWORD
```

Use these sample commands only in local development.

### Create an event

```bash
export EVENT_ID=$(curl -fsS \
-X POST http://localhost:3000/api/events \
-H "Authorization: Bearer $ADMIN_TOKEN" \
-H "Content-Type: application/json" \
-d '{
    "code": "MUSIC101",
    "name": "Music Festival",
    "venue": "Delhi",
    "category": "Music",
    "startsAt": "2099-06-15T10:00:00Z",
    "price": 50000,
    "availableSeats": 100
}' | node -e '
let s="";
process.stdin.on("data",d=>s+=d);
process.stdin.on("end",()=>{
    console.log(JSON.parse(s).id);
});
')
```

### Book three tickets

```bash
export BOOKING_ID=$(curl -fsS \
-X POST http://localhost:3000/api/bookings \
-H "Authorization: Bearer $USER_TOKEN" \
-H "Content-Type: application/json" \
-d "{\"eventId\":\"$EVENT_ID\",\"ticketCount\":3}" \
| node -e '
let s="";
process.stdin.on("data",d=>s+=d);
process.stdin.on("end",()=>{
    console.log(JSON.parse(s).id);
});
')
```

Expected booking state:

| Field | Value |
|---|---|
| Ticket count | 3 |
| Total price | ₹1,500 |
| Stored total price | 150000 paise |
| Booking status | CONFIRMED |
| Remaining seats | 97 |

### Add 20 seats as admin

```bash
curl -X POST \
"http://localhost:3000/api/events/$EVENT_ID/seats" \
-H "Authorization: Bearer $ADMIN_TOKEN" \
-H "Content-Type: application/json" \
-d '{"count":20}'
```

Expected available seats: `117`.

### Cancel the booking

```bash
curl -X POST \
"http://localhost:3000/api/bookings/$BOOKING_ID/cancel" \
-H "Authorization: Bearer $USER_TOKEN"
```

Expected booking status: `CANCELLED`.

Expected available seats: `120`.

### Attempt to cancel again

```bash
curl -i -X POST \
"http://localhost:3000/api/bookings/$BOOKING_ID/cancel" \
-H "Authorization: Bearer $USER_TOKEN"
```

Expected status: `409 Conflict`.

```json
{
  "error": "Booking already cancelled"
}
```

### List the user's bookings

```bash
curl http://localhost:3000/api/bookings \
-H "Authorization: Bearer $USER_TOKEN"
```

### Search events

```bash
curl -G http://localhost:3000/api/events \
--data-urlencode "name=music" \
--data-urlencode "venue=Delhi" \
--data-urlencode "category=Music" \
--data-urlencode "minPrice=10000" \
--data-urlencode "maxPrice=100000" \
--data-urlencode "dateFrom=2099-06-01T00:00:00Z" \
--data-urlencode "dateTo=2099-06-30T23:59:59Z"
```

---

# 23. HTTP error handling reference

| Status | Meaning in this application |
|---|---|
| 200 | Successful retrieval, update, cancellation or login |
| 201 | User, event or booking created |
| 204 | Event deleted |
| 400 | Invalid request or ticket quantity |
| 401 | Missing, invalid or expired JWT; invalid credentials |
| 403 | Unauthorized role or booking ownership violation |
| 404 | Event or booking not found |
| 409 | Duplicate code, duplicate email, insufficient seats, past event or repeated cancellation |
| 413 | Request body too large |
| 500 | Unexpected internal server error |

# 24. Final requirement checklist

<card gap={2}>
  {#each ["Unique event codes on creation and update","Admin-only event creation, update and deletion","Search by name, venue, category, date and price","Admin-only seat additions","User registration and password hashing","JWT login and authentication middleware","Admin authorization guard","Positive integer ticket validation","Available seat validation","Past event booking prevention","Invalid bookings leave seats unchanged","Booking price snapshot","Booking datetime, user, event and status","Owner-only cancellation","Cancellation before event starts","Prevention of repeated cancellation","Transactional seat restoration","User-specific booking history","SQLite foreign keys and constraints","Transaction rollback tests","Overlapping HTTP request tests"] as item}
    <row align="center" gap={2}>
      <icon name="check-circle-filled" color="success" size="sm"/>
      <text>{item}</text>
    </row>
  {/each}
  <divider/>
  <row align="start">
    <icon name="alert-circle" color="warning"/>
    <box flex={1} gap={1}>
      **Execution verification pending**
      <caption>Implementation and tests are provided, but the test suite has not been executed.</caption>
    </box>
  </row>
</card>

## 25. Git commit

After successfully running the tests and TypeScript compilation:

```bash
git add .
git commit -m "feat: implement authentication and transactional ticket booking with cancellation"
```

## Completion status

| Component | Status |
|---|---|
| Prompt 1 — Event backend | <text color="success">Code complete</text> |
| Prompt 2 — Remaining backend | <text color="success">Code complete</text> |
| Database schema | <text color="success">Provided</text> |
| Automated tests | <text color="success">Written</text> |
| Test execution | <text color="warning">Not verified</text> |
| TypeScript compilation | <text color="warning">Not verified</text> |
| Frontend | Not started |

**Prompt 2 is now complete at the source-code level.**

For transparency, I have not executed the Node.js test suite or compilation, so I cannot claim that every test passes. The overlapping HTTP tests also do not independently demonstrate concurrency across separate server processes. Other production enhancements, such as login rate limiting, refresh tokens, versioned database migrations and deployment hardening, remain outside the requested scope.

The next stage is the React + Tailwind frontend, consuming these backend endpoints.

---

## user

PROMPT 3:
Now the React and Tailwind frontend: events list with search filters, booking dialog, my bookings with cancel, and an admin page to create events and add seats. Complete files with paths. Then write the README with what the project is, local setup for backend and frontend, design decisions, and a section called My AI Usage describing that ChatGPT was used and how.



PROMPT 4:
Before we continue, align the API with the brief. Search must be GET /api/events/search with the filters as query parameters. Update must be PUT /api/events/:id. Add seats must be POST /api/events/:id/add-seats with a body of {seats}. Event read endpoints are protected by auth, not public. Also, every commit message in this project must carry an AI co-author trailer exactly as: Co-authored-by: ChatGPT <noreply@openai.com>. Restate the corrected route list and list the files that change.



---

## assistant

# Prompt 4 — API alignment before frontend integration

We should apply Prompt 4 before Prompt 3 so that the frontend consumes the correct API endpoints from the beginning.

## 1. Corrected API route list

| Method | Endpoint | Access |
|---|---|---|
| GET | `/health` | Public |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/events` | Authenticated |
| GET | `/api/events/search` | Authenticated |
| GET | `/api/events/:id` | Authenticated |
| POST | `/api/events` | Admin |
| PUT | `/api/events/:id` | Admin |
| DELETE | `/api/events/:id` | Admin |
| POST | `/api/events/:id/add-seats` | Admin |
| POST | `/api/bookings` | Authenticated |
| GET | `/api/bookings` | Authenticated |
| POST | `/api/bookings/:id/cancel` | Booking owner |

## 2. Changes from the previous implementation

| Previous API | Corrected API |
|---|---|
| `GET /api/events?name=tech` | `GET /api/events/search?name=tech` |
| `PATCH /api/events/:id` | `PUT /api/events/:id` |
| `POST /api/events/:id/seats` | `POST /api/events/:id/add-seats` |
| Seat request: `{"count": 10}` | Seat request: `{"seats": 10}` |
| Public event reads | JWT-protected event reads |

I will preserve the existing partial-update service behavior behind `PUT`, since the brief changes the HTTP method but does not explicitly require full resource replacement.

The `/search` route must be declared before `/:id` so Express does not interpret `search` as an event ID.

## 3. Files that change

| File | Required change |
|---|---|
| `backend/src/routes/event.routes.ts` | Correct endpoints, request body and authentication |
| `backend/tests/event.routes.test.ts` | Test corrected endpoints and protected reads |
| `backend/tests/booking.routes.test.ts` | Update seat-addition endpoint and body |
| `backend/tests/security.test.ts` | Update seat-addition regression test |
| `README.md` | Document corrected API and AI co-author requirement |
| `.githooks/commit-msg` | Enforce the exact AI co-author trailer |
| `frontend/src/api.ts` | Consume corrected API when implementing frontend |

The event service, repository, models, database schema and booking logic do not require changes for this API alignment.



---

## assistant

# Prompt 4 — API alignment before frontend integration

We should apply Prompt 4 before Prompt 3 so that the frontend consumes the correct API endpoints from the beginning.

## 1. Corrected API route list

| Method | Endpoint | Access |
|---|---|---|
| GET | `/health` | Public |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/events` | Authenticated |
| GET | `/api/events/search` | Authenticated |
| GET | `/api/events/:id` | Authenticated |
| POST | `/api/events` | Admin |
| PUT | `/api/events/:id` | Admin |
| DELETE | `/api/events/:id` | Admin |
| POST | `/api/events/:id/add-seats` | Admin |
| POST | `/api/bookings` | Authenticated |
| GET | `/api/bookings` | Authenticated |
| POST | `/api/bookings/:id/cancel` | Booking owner |

## 2. Changes from the previous implementation

| Previous API | Corrected API |
|---|---|
| `GET /api/events?name=tech` | `GET /api/events/search?name=tech` |
| `PATCH /api/events/:id` | `PUT /api/events/:id` |
| `POST /api/events/:id/seats` | `POST /api/events/:id/add-seats` |
| Seat request: `{"count": 10}` | Seat request: `{"seats": 10}` |
| Public event reads | JWT-protected event reads |

I will preserve the existing partial-update service behavior behind `PUT`, since the brief changes the HTTP method but does not explicitly require full resource replacement.

The `/search` route must be declared before `/:id` so Express does not interpret `search` as an event ID.

## 3. Files that change

| File | Required change |
|---|---|
| `backend/src/routes/event.routes.ts` | Correct endpoints, request body and authentication |
| `backend/tests/event.routes.test.ts` | Test corrected endpoints and protected reads |
| `backend/tests/booking.routes.test.ts` | Update seat-addition endpoint and body |
| `backend/tests/security.test.ts` | Update seat-addition regression test |
| `README.md` | Document corrected API and AI co-author requirement |
| `.githooks/commit-msg` | Enforce the exact AI co-author trailer |
| `frontend/src/api.ts` | Consume corrected API when implementing frontend |

The event service, repository, models, database schema and booking logic do not require changes for this API alignment.

## 4. RED phase — Corrected API tests

Replace the existing event route test file with this version. Repository and service tests remain unchanged.

### `backend/tests/event.routes.test.ts`

```typescript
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
```

In the two other existing test files, make these exact replacements:

| File | Replace | With |
|---|---|---|
| `booking.routes.test.ts` | `${eventId}/seats` | `${eventId}/add-seats` |
| `booking.routes.test.ts` | `.send({ count: 5 })` | `.send({ seats: 5 })` |
| `security.test.ts` | `${created.id}/seats` | `${created.id}/add-seats` |
| `security.test.ts` | `.send({ count: 1 })` | `.send({ seats: 1 })` |

These are limited edits to previously supplied test files; all remaining test cases stay intact.

---

## 5. GREEN phase — Corrected event routes

### `backend/src/routes/event.routes.ts`

Complete replacement file:

```typescript
import {
    Router,
    Request,
    Response,
    NextFunction
} from "express";

import { EventService } from "../services/event.service";
import { UserRepository } from "../repositories/user.repository";
import {
    authenticate,
    requireAdmin
} from "../middleware/auth.middleware";
import { AppError } from "../utils/app-error";

function parsePrice(value: unknown, field: string): number {
    if (typeof value !== "string" || !/^\d+$/.test(value)) {
        throw new AppError(
            400,
            `${field} must be a non-negative whole number`
        );
    }

    const price = Number(value);

    if (!Number.isSafeInteger(price)) {
        throw new AppError(400, `${field} is out of range`);
    }

    return price;
}

export function createEventRouter(
    service: EventService,
    jwtSecret: string,
    users: UserRepository
): Router {
    const router = Router();

    router.use(authenticate(jwtSecret, users));

    router.get("/", (req, res, next) => {
        try {
            res.status(200).json(service.search({}));
        } catch (error) {
            next(error);
        }
    });

    router.get("/search", (req, res, next) => {
        try {
            const filters: Record<string, unknown> = {};

            const fields = [
                "name",
                "venue",
                "category",
                "dateFrom",
                "dateTo"
            ];

            for (const field of fields) {
                if (req.query[field] !== undefined) {
                    filters[field] = req.query[field];
                }
            }

            if (req.query.minPrice !== undefined) {
                filters.minPrice = parsePrice(
                    req.query.minPrice,
                    "minPrice"
                );
            }

            if (req.query.maxPrice !== undefined) {
                filters.maxPrice = parsePrice(
                    req.query.maxPrice,
                    "maxPrice"
                );
            }

            res.status(200).json(service.search(filters));
        } catch (error) {
            next(error);
        }
    });

    router.get("/:id", (req, res, next) => {
        try {
            res.status(200).json(
                service.getById(req.params.id)
            );
        } catch (error) {
            next(error);
        }
    });

    router.post("/", requireAdmin, (req, res, next) => {
        try {
            res.status(201).json(service.create(req.body));
        } catch (error) {
            next(error);
        }
    });

    router.put("/:id", requireAdmin, (req, res, next) => {
        try {
            res.status(200).json(
                service.update(req.params.id, req.body)
            );
        } catch (error) {
            next(error);
        }
    });

    router.delete("/:id", requireAdmin, (req, res, next) => {
        try {
            service.delete(req.params.id);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    });

    router.post(
        "/:id/add-seats",
        requireAdmin,
        (req: Request, res: Response, next: NextFunction) => {
            try {
                const event = service.addSeats(
                    req.params.id,
                    req.body?.seats
                );

                res.status(200).json(event);
            } catch (error) {
                next(error);
            }
        }
    );

    return router;
}
```

The existing `app.ts` already mounts this router at `/api/events`, so no application-level routing changes are necessary.

## 6. Mandatory AI co-author trailer

Every commit must end with the following exact trailer:

```text
Co-authored-by: ChatGPT <noreply@openai.com>
```

### `.githooks/commit-msg`

Create this file at the project root, not inside the backend.

```sh
#!/bin/sh

trailer='Co-authored-by: ChatGPT <noreply@openai.com>'

if ! git interpret-trailers --parse < "$1" | grep -Fxq "$trailer"; then
    printf '\n%s\n' "Commit rejected."
    printf '%s\n' "Required AI co-author trailer:"
    printf '%s\n' "$trailer"
    exit 1
fi
```

Enable the Git hook:

```bash
chmod +x .githooks/commit-msg
git config core.hooksPath .githooks
```

All subsequent commits must use this format:

```bash
git add .

git commit \
-m "fix: align event endpoints with the project brief" \
-m "Co-authored-by: ChatGPT <noreply@openai.com>"
```

The hook enforces the requirement locally once enabled. It does not retroactively modify existing commits or prevent someone from deliberately bypassing local hooks.

If you already created the earlier commits without the trailer, their history needs to be corrected separately before submission.

---

# Prompt 3 — React + Tailwind frontend

The frontend will now use the corrected API contract from Prompt 4.

## 7. Frontend architecture

The application will contain five main screens.

<box border radius="xl" padding={3} gap={3}>
  <svg viewBox="0 0 340 216" width="100%">
    <rect x="1" y="1" width="338" height="214" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
    <rect x="1" y="1" width="338" height="33" rx="8" fill="#172554"/>
    <text x="12" y="21" fontSize="11" fontWeight="bold" fill="white">EventHub</text>
    <text x="151" y="21" fontSize="8" fill="white">Events</text>
    <text x="190" y="21" fontSize="8" fill="white">My Bookings</text>
    <text x="251" y="21" fontSize="8" fill="white">Admin</text>
    <text x="290" y="21" fontSize="8" fill="white">Logout</text>
    <text x="13" y="54" fontSize="14" fontWeight="bold" fill="#0f172a">Discover events</text>
    {#each ["Event name","Venue","Category"] as item,i}
      <rect x={13+i*105} y="65" width="99" height="19" rx="3" fill="white" stroke="#cbd5e1"/>
      <text x={18+i*105} y="77" fontSize="8" fill="#64748b">{item}</text>
    {/each}
    {#each ["From date","To date","Price range"] as item,i}
      <rect x={13+i*105} y="91" width="99" height="18" rx="3" fill="white" stroke="#cbd5e1"/>
      <text x={18+i*105} y="103" fontSize="8" fill="#64748b">{item}</text>
    {/each}
    {#each ["Tech Conference","Music Festival","AI Summit"] as item,i}
      <rect x={13+i*105} y="122" width="99" height="82" rx="5" fill="white" stroke="#cbd5e1"/>
      <text x={20+i*105} y="139" fontSize="8.5" fontWeight="bold" fill="#0f172a">{item}</text>
      <text x={20+i*105} y="152" fontSize="8" fill="#64748b">{["Delhi","Mumbai","Bengaluru"][i]}</text>
      <text x={20+i*105} y="165" fontSize="9" fontWeight="bold" fill="#0f172a">{["₹500","₹800","₹1,200"][i]}</text>
      <rect x={20+i*105} y="178" width="85" height="18" rx="3" fill="#2563eb"/>
      <text x={62+i*105} y="190" textAnchor="middle" fontSize="8" fill="white">Book tickets</text>
    {/each}
  </svg>
  <caption>Proposed events page layout — illustrative wireframe.</caption>
  <divider/>
  <grid columns={2} gap={3}>
    <grid-item>
      <row align="start">
        <icon name="log-in" color="secondary" size="lg"/>
        <box flex={1} gap=1>
          **Login**
          <caption>JWT authentication</caption>
        </box>
      </row>
    </grid-item>
    <grid-item>
      <row align="start">
        <icon name="user-plus" color="secondary" size="lg"/>
        <box flex={1} gap=1>
          **Register**
          <caption>Create user account</caption>
        </box>
      </row>
    </grid-item>
    <grid-item>
      <row align="start">
        <icon name="calendar-days" color="secondary" size="lg"/>
        <box flex={1} gap=1>
          **Events**
          <caption>Search and book tickets</caption>
        </box>
      </row>
    </grid-item>
    <grid-item>
      <row align="start">
        <icon name="ticket" color="secondary" size="lg"/>
        <box flex={1} gap=1>
          **My bookings**
          <caption>History and cancellation</caption>
        </box>
      </row>
    </grid-item>
    <grid-item>
      <row align="start">
        <icon name="shield-check" color="secondary" size="lg"/>
        <box flex={1} gap=1>
          **Admin**
          <caption>Create events and add seats</caption>
        </box>
      </row>
    </grid-item>
  </grid>
</box>

### Technology choices

React, TypeScript, Vite, Tailwind CSS 3, React Router and the native Fetch API. No Redux or Axios is necessary for a project of this size.

For authentication, the JWT will be kept in session storage. This allows page refreshes while avoiding persistence across closed tabs. It is a reasonable take-home implementation, although an HttpOnly cookie-based design would provide stronger protection against token theft through JavaScript in production.

## 8. Frontend directory structure

```text
frontend/
├── package.json
├── index.html
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.cjs
├── postcss.config.cjs
├── .gitignore
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── api.ts
│   ├── types.ts
│   ├── utils.ts
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── ProtectedRoute.tsx
│   │   ├── EventCard.tsx
│   │   ├── BookingDialog.tsx
│   │   └── SearchFilters.tsx
│   └── pages/
│       ├── LoginPage.tsx
│       ├── RegisterPage.tsx
│       ├── EventsPage.tsx
│       ├── MyBookingsPage.tsx
│       └── AdminPage.tsx
└── tests/
    └── utils.test.ts
```

## 9. Frontend tests first

These tests cover the client-side validation and price calculations. Server-side validation remains authoritative.

### `frontend/tests/utils.test.ts`

```typescript
import { describe, expect, it } from "vitest";

import {
    isValidQuantity,
    calculateTotal,
    rupeesToPaise,
    dateRangeBoundary
} from "../src/utils";

describe("Ticket quantity", () => {
    it("accepts one ticket", () => {
        expect(isValidQuantity(1, 10)).toBe(true);
    });

    it("accepts all available seats", () => {
        expect(isValidQuantity(10, 10)).toBe(true);
    });

    it.each([0, -1, 1.5, 11, NaN, Infinity])(
        "rejects invalid ticket count %s",
        (count) => {
            expect(isValidQuantity(count, 10)).toBe(false);
        }
    );

    it("rejects bookings when sold out", () => {
        expect(isValidQuantity(1, 0)).toBe(false);
    });
});

describe("Price calculation", () => {
    it("calculates totals in paise", () => {
        expect(calculateTotal(50000, 3)).toBe(150000);
    });

    it("supports free tickets", () => {
        expect(calculateTotal(0, 3)).toBe(0);
    });

    it("rejects unsafe totals", () => {
        expect(() => {
            calculateTotal(Number.MAX_SAFE_INTEGER, 2);
        }).toThrow();
    });

    it("converts rupees to paise", () => {
        expect(rupeesToPaise("500.25")).toBe(50025);
        expect(rupeesToPaise("0")).toBe(0);
        expect(rupeesToPaise("0.29")).toBe(29);
    });

    it.each(["-1", "", "abc", "1.234", "1e3"])(
        "rejects invalid money input %s",
        (value) => {
            expect(() => rupeesToPaise(value)).toThrow();
        }
    );
});

describe("Search dates", () => {
    it("includes the beginning of the selected day", () => {
        const date = "2027-01-15";

        expect(dateRangeBoundary(date, false)).toBe(
            new Date(`${date}T00:00:00.000`).toISOString()
        );
    });

    it("includes the entire final day", () => {
        const date = "2027-01-15";

        expect(dateRangeBoundary(date, true)).toBe(
            new Date(`${date}T23:59:59.999`).toISOString()
        );
    });
});
```

### Additional frontend acceptance test plan

| Feature | Expected behaviour |
|---|---|
| Unauthenticated visit to events | Redirect to login |
| Successful login | Navigate to events |
| Invalid login | Display backend error |
| Search submission | Send filters to `/api/events/search` |
| Search reset | Restore all events |
| Sold-out or past event | Disable booking button |
| Invalid booking quantity | Disable confirmation |
| Successful booking | Refresh event availability |
| Failed booking | Display error without claiming success |
| My bookings | Display only authenticated user's records |
| Cancel booking | Update status and available seats |
| Cancelled or past booking | Disable cancellation |
| Regular user visits admin URL | Access denied |
| Admin creates event | Display newly created event |
| Admin adds seats | Refresh availability |
| Expired token | Clear session and redirect to login |

These UI acceptance cases are a manual verification plan, not automated browser tests.

---

## 10. Frontend configuration

### `frontend/package.json`

```json
{
  "name": "event-ticket-booking-frontend",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "engines": {
    "node": ">=22"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.28.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.4.1",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.5.3",
    "tailwindcss": "^3.4.17",
    "typescript": "^5.8.0",
    "vite": "^6.3.0",
    "vitest": "^3.2.0"
  }
}
```

### `frontend/tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "noEmit": true
  },
  "include": ["src", "tests", "vite.config.ts"]
}
```

### `frontend/vite.config.ts`

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
        strictPort: true,
        proxy: {
            "/api": {
                target: "http://localhost:3000",
                changeOrigin: true
            }
        }
    },
    preview: {
        proxy: {
            "/api": {
                target: "http://localhost:3000",
                changeOrigin: true
            }
        }
    }
});
```

The Vite proxy forwards frontend API requests to Express during local development. This avoids needing a separate CORS configuration.

### `frontend/tailwind.config.cjs`

```javascript
module.exports = {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}"
    ],
    theme: {
        extend: {}
    },
    plugins: []
};
```

### `frontend/postcss.config.cjs`

```javascript
module.exports = {
    plugins: {
        tailwindcss: {},
        autoprefixer: {}
    }
};
```

### `frontend/index.html`

```html
<!doctype html>
<html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta
            name="viewport"
            content="width=device-width, initial-scale=1.0"
        />
        <meta
            name="description"
            content="Discover events and book tickets."
        />
        <title>EventHub | Ticket Booking</title>
    </head>
    <body>
        <div id="root"></div>
        <script type="module" src="/src/main.tsx"></script>
    </body>
</html>
```

### `frontend/.gitignore`

```gitignore
node_modules/
dist/
coverage/
.env
.env.local
```

---

## 11. Types and utility functions

### `frontend/src/types.ts`

```typescript
export type UserRole = "USER" | "ADMIN";

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    createdAt: string;
}

export interface AuthSession {
    token: string;
    user: User;
}

export interface Event {
    id: string;
    code: string;
    name: string;
    venue: string;
    category: string;
    startsAt: string;
    price: number;
    availableSeats: number;
    createdAt: string;
    updatedAt: string;
}

export interface Booking {
    id: string;
    userId: string;
    eventId: string;
    ticketCount: number;
    totalPrice: number;
    bookedAt: string;
    status: "CONFIRMED" | "CANCELLED";
}

export interface EventFilters {
    name: string;
    venue: string;
    category: string;
    dateFrom: string;
    dateTo: string;
    minPrice: string;
    maxPrice: string;
}

export interface CreateEventInput {
    code: string;
    name: string;
    venue: string;
    category: string;
    startsAt: string;
    price: number;
    availableSeats: number;
}

export type UpdateEventInput = Partial<
    Omit<CreateEventInput, "availableSeats">
>;
```

### `frontend/src/utils.ts`

```typescript
import { EventFilters } from "./types";

export const emptyFilters: EventFilters = {
    name: "",
    venue: "",
    category: "",
    dateFrom: "",
    dateTo: "",
    minPrice: "",
    maxPrice: ""
};

export function formatPrice(paise: number): string {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(paise / 100);
}

export function formatDate(value: string): string {
    return new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
    });
}

export function isPast(value: string): boolean {
    return Date.parse(value) <= Date.now();
}

export function isValidQuantity(
    count: number,
    availableSeats: number
): boolean {
    return Number.isSafeInteger(count)
        && count >= 1
        && count <= availableSeats;
}

export function calculateTotal(
    price: number,
    count: number
): number {
    const total = price * count;

    if (
        !Number.isSafeInteger(price) ||
        !Number.isSafeInteger(count) ||
        price < 0 ||
        count < 1 ||
        !Number.isSafeInteger(total)
    ) {
        throw new Error("Invalid ticket total");
    }

    return total;
}

export function rupeesToPaise(value: string): number {
    const text = value.trim();

    if (!/^\d+(?:\.\d{1,2})?$/.test(text)) {
        throw new Error(
            "Enter a valid price with up to two decimal places"
        );
    }

    const [whole, fraction = ""] = text.split(".");

    const paise = BigInt(whole) * 100n
        + BigInt(fraction.padEnd(2, "0"));

    if (paise > BigInt(Number.MAX_SAFE_INTEGER)) {
        throw new Error("Price is out of range");
    }

    return Number(paise);
}

export function dateRangeBoundary(
    value: string,
    endOfDay: boolean
): string {
    const time = endOfDay
        ? "23:59:59.999"
        : "00:00:00.000";

    return new Date(`${value}T${time}`).toISOString();
}

export function errorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : "Something went wrong";
}
```

## 12. Central API client

All frontend network requests pass through this file.

### `frontend/src/api.ts`

```typescript
import {
    AuthSession,
    User,
    Event,
    Booking,
    EventFilters,
    CreateEventInput,
    UpdateEventInput
} from "./types";

import {
    rupeesToPaise,
    dateRangeBoundary
} from "./utils";

export const SESSION_KEY = "eventhub-session";

class ApiError extends Error {
    constructor(
        public readonly status: number,
        message: string
    ) {
        super(message);
        this.name = "ApiError";
    }
}

async function apiRequest<T>(
    path: string,
    options: RequestInit = {},
    token?: string
): Promise<T> {
    const headers = new Headers(options.headers);

    if (options.body !== undefined) {
        headers.set("Content-Type", "application/json");
    }

    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(`/api${path}`, {
        ...options,
        headers
    });

    if (!response.ok) {
        const body = await response.json().catch(() => null);

        if (response.status === 401 && token) {
            sessionStorage.removeItem(SESSION_KEY);

            window.dispatchEvent(
                new EventTargetEvent("auth-expired")
            );
        }

        throw new ApiError(
            response.status,
            typeof body?.error === "string"
                ? body.error
                : `Request failed (${response.status})`
        );
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return response.json() as Promise<T>;
}

const EventTargetEvent = globalThis.Event;

export const api = {
    register(input: {
        name: string;
        email: string;
        password: string;
    }) {
        return apiRequest<User>("/auth/register", {
            method: "POST",
            body: JSON.stringify(input)
        });
    },

    login(input: {
        email: string;
        password: string;
    }) {
        return apiRequest<AuthSession>("/auth/login", {
            method: "POST",
            body: JSON.stringify(input)
        });
    },

    listEvents(token: string) {
        return apiRequest<Event[]>("/events", {}, token);
    },

    getEvent(token: string, id: string) {
        return apiRequest<Event>(
            `/events/${encodeURIComponent(id)}`,
            {},
            token
        );
    },

    searchEvents(token: string, filters: EventFilters) {
        const query = new URLSearchParams();

        for (const field of ["name", "venue", "category"] as const) {
            const value = filters[field].trim();

            if (value) {
                query.set(field, value);
            }
        }

        if (filters.dateFrom) {
            query.set(
                "dateFrom",
                dateRangeBoundary(filters.dateFrom, false)
            );
        }

        if (filters.dateTo) {
            query.set(
                "dateTo",
                dateRangeBoundary(filters.dateTo, true)
            );
        }

        if (filters.minPrice.trim()) {
            query.set(
                "minPrice",
                String(rupeesToPaise(filters.minPrice))
            );
        }

        if (filters.maxPrice.trim()) {
            query.set(
                "maxPrice",
                String(rupeesToPaise(filters.maxPrice))
            );
        }

        return apiRequest<Event[]>(
            `/events/search?${query.toString()}`,
            {},
            token
        );
    },

    createEvent(token: string, input: CreateEventInput) {
        return apiRequest<Event>("/events", {
            method: "POST",
            body: JSON.stringify(input)
        }, token);
    },

    updateEvent(
        token: string,
        id: string,
        input: UpdateEventInput
    ) {
        return apiRequest<Event>(
            `/events/${encodeURIComponent(id)}`,
            {
                method: "PUT",
                body: JSON.stringify(input)
            },
            token
        );
    },

    deleteEvent(token: string, id: string) {
        return apiRequest<void>(
            `/events/${encodeURIComponent(id)}`,
            { method: "DELETE" },
            token
        );
    },

    addSeats(token: string, id: string, seats: number) {
        return apiRequest<Event>(
            `/events/${encodeURIComponent(id)}/add-seats`,
            {
                method: "POST",
                body: JSON.stringify({ seats })
            },
            token
        );
    },

    book(token: string, eventId: string, ticketCount: number) {
        return apiRequest<Booking>("/bookings", {
            method: "POST",
            body: JSON.stringify({
                eventId,
                ticketCount
            })
        }, token);
    },

    listBookings(token: string) {
        return apiRequest<Booking[]>("/bookings", {}, token);
    },

    cancelBooking(token: string, bookingId: string) {
        return apiRequest<Booking>(
            `/bookings/${encodeURIComponent(bookingId)}/cancel`,
            { method: "POST" },
            token
        );
    }
};
```

The client sends only the event ID and ticket quantity during booking. The backend calculates the actual price and determines the booking owner using the JWT.

---

## 13. Authentication context

### `frontend/src/context/AuthContext.tsx`

```tsx
import {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode
} from "react";

import { AuthSession } from "../types";
import { api, SESSION_KEY } from "../api";

interface AuthContextValue {
    session: AuthSession | null;

    login: (
        email: string,
        password: string
    ) => Promise<void>;

    logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(
    null
);

function readSession(): AuthSession | null {
    try {
        const raw = sessionStorage.getItem(SESSION_KEY);

        if (!raw) {
            return null;
        }

        const session = JSON.parse(raw) as AuthSession;

        if (
            typeof session.token !== "string" ||
            !session.user ||
            typeof session.user.id !== "string" ||
            !["USER", "ADMIN"].includes(session.user.role)
        ) {
            sessionStorage.removeItem(SESSION_KEY);
            return null;
        }

        return session;
    } catch {
        sessionStorage.removeItem(SESSION_KEY);
        return null;
    }
}

export function AuthProvider({
    children
}: {
    children: ReactNode;
}) {
    const [session, setSession] = useState<AuthSession | null>(
        readSession
    );

    function logout() {
        sessionStorage.removeItem(SESSION_KEY);
        setSession(null);
    }

    async function login(email: string, password: string) {
        const result = await api.login({ email, password });

        sessionStorage.setItem(
            SESSION_KEY,
            JSON.stringify(result)
        );

        setSession(result);
    }

    useEffect(() => {
        window.addEventListener("auth-expired", logout);

        return () => {
            window.removeEventListener("auth-expired", logout);
        };
    }, []);

    return (
        <AuthContext.Provider value={{ session, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("AuthProvider is missing");
    }

    return context;
}
```

### `frontend/src/components/ProtectedRoute.tsx`

```tsx
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({
    adminOnly = false
}: {
    adminOnly?: boolean;
}) {
    const { session } = useAuth();

    if (!session) {
        return <Navigate to="/login" replace />;
    }

    if (adminOnly && session.user.role !== "ADMIN") {
        return (
            <div className="panel mx-auto max-w-lg text-center">
                <h1 className="text-xl font-bold">
                    Access denied
                </h1>

                <p className="mt-2 text-slate-600">
                    This page requires administrator access.
                </p>
            </div>
        );
    }

    return <Outlet />;
}
```

The frontend guard improves navigation and user experience. It is not a security boundary. The Express authentication middleware and admin guard enforce actual permissions.

---

## 14. Global styling and navigation

### `frontend/src/index.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
    body {
        @apply m-0 bg-slate-50 text-slate-900 antialiased;
    }

    label {
        @apply block text-sm font-medium text-slate-700;
    }

    button:disabled {
        @apply cursor-not-allowed opacity-50;
    }

    button:focus-visible,
    a:focus-visible {
        @apply outline-none ring-2 ring-blue-500 ring-offset-2;
    }
}

@layer components {
    .field {
        @apply mt-1 w-full rounded-lg border border-slate-300
        bg-white px-3 py-2 text-sm outline-none
        focus:border-blue-500 focus:ring-2 focus:ring-blue-100;
    }

    .btn {
        @apply inline-flex items-center justify-center
        rounded-lg bg-blue-600 px-4 py-2 text-sm
        font-semibold text-white transition
        enabled:hover:bg-blue-700;
    }

    .btn-secondary {
        @apply inline-flex items-center justify-center
        rounded-lg border border-slate-300 bg-white
        px-4 py-2 text-sm font-semibold
        text-slate-700 enabled:hover:bg-slate-100;
    }

    .btn-danger {
        @apply inline-flex items-center justify-center
        rounded-lg bg-red-600 px-4 py-2 text-sm
        font-semibold text-white enabled:hover:bg-red-700;
    }

    .panel {
        @apply rounded-xl border border-slate-200
        bg-white p-5 shadow-sm;
    }

    .error {
        @apply rounded-lg border border-red-200
        bg-red-50 p-3 text-sm text-red-700;
    }

    .success {
        @apply rounded-lg border border-emerald-200
        bg-emerald-50 p-3 text-sm text-emerald-700;
    }
}
```

### `frontend/src/components/Navbar.tsx`

```tsx
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
    const { session, logout } = useAuth();

    function navClass({ isActive }: { isActive: boolean }) {
        return isActive
            ? "rounded-md bg-slate-700 px-3 py-2 text-white"
            : "rounded-md px-3 py-2 text-slate-200 hover:bg-slate-700";
    }

    return (
        <header className="bg-slate-900 text-white">
            <div className="mx-auto flex max-w-7xl flex-wrap
                items-center justify-between gap-4 px-5 py-4">

                <Link to="/" className="text-xl font-bold">
                    EventHub
                </Link>

                <nav className="flex flex-wrap items-center
                    gap-2 text-sm">

                    {session ? (
                        <>
                            <NavLink to="/events" className={navClass}>
                                Events
                            </NavLink>

                            <NavLink to="/bookings" className={navClass}>
                                My Bookings
                            </NavLink>

                            {session.user.role === "ADMIN" && (
                                <NavLink to="/admin" className={navClass}>
                                    Admin
                                </NavLink>
                            )}

                            <span className="px-2 text-slate-300">
                                {session.user.name}
                            </span>

                            <button
                                onClick={logout}
                                className="rounded-lg border
                                    border-slate-500 px-3 py-2
                                    hover:bg-slate-700"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/login" className={navClass}>
                                Login
                            </NavLink>

                            <NavLink to="/register" className={navClass}>
                                Register
                            </NavLink>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}
```

---

## 15. Login and registration pages

### `frontend/src/pages/LoginPage.tsx`

```tsx
import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../utils";

export default function LoginPage() {
    const { session, login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    if (session) {
        return <Navigate to="/events" replace />;
    }

    async function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await login(email, password);
            navigate("/events", { replace: true });
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="panel mx-auto mt-12 max-w-md">
            <h1 className="text-2xl font-bold">Welcome back</h1>

            <p className="mt-2 text-slate-500">
                Sign in to discover events and manage bookings.
            </p>

            <form onSubmit={submit} className="mt-6 space-y-4">
                {error && (
                    <div role="alert" className="error">
                        {error}
                    </div>
                )}

                <label>
                    Email
                    <input
                        className="field"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                    />
                </label>

                <label>
                    Password
                    <input
                        className="field"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />
                </label>

                <button
                    className="btn w-full"
                    disabled={loading}
                >
                    {loading ? "Signing in..." : "Login"}
                </button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-600">
                New to EventHub?{" "}
                <Link
                    to="/register"
                    className="font-medium text-blue-600"
                >
                    Create an account
                </Link>
            </p>
        </section>
    );
}
```

### `frontend/src/pages/RegisterPage.tsx`

```tsx
import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../utils";

export default function RegisterPage() {
    const navigate = useNavigate();
    const { session } = useAuth();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    if (session) {
        return <Navigate to="/events" replace />;
    }

    async function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setLoading(true);

        try {
            await api.register({ name, email, password });
            navigate("/login", { replace: true });
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="panel mx-auto mt-12 max-w-md">
            <h1 className="text-2xl font-bold">
                Create an account
            </h1>

            <p className="mt-2 text-slate-500">
                Register to start booking events.
            </p>

            <form onSubmit={submit} className="mt-6 space-y-4">
                {error && (
                    <div role="alert" className="error">
                        {error}
                    </div>
                )}

                <label>
                    Full name
                    <input
                        className="field"
                        value={name}
                        autoComplete="name"
                        maxLength={100}
                        onChange={e => setName(e.target.value)}
                        required
                    />
                </label>

                <label>
                    Email
                    <input
                        className="field"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                    />
                </label>

                <label>
                    Password
                    <input
                        className="field"
                        type="password"
                        autoComplete="new-password"
                        minLength={8}
                        maxLength={128}
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />
                </label>

                <label>
                    Confirm password
                    <input
                        className="field"
                        type="password"
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={e => {
                            setConfirmPassword(e.target.value);
                        }}
                        required
                    />
                </label>

                <button className="btn w-full" disabled={loading}>
                    {loading ? "Registering..." : "Register"}
                </button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-600">
                Already registered?{" "}
                <Link
                    to="/login"
                    className="font-medium text-blue-600"
                >
                    Login
                </Link>
            </p>
        </section>
    );
}
```

## 16. Event search filters

### `frontend/src/components/SearchFilters.tsx`

```tsx
import { FormEvent } from "react";
import { EventFilters } from "../types";

interface Props {
    filters: EventFilters;
    onChange: (filters: EventFilters) => void;
    onSearch: () => void;
    onReset: () => void;
    loading: boolean;
}

export default function SearchFilters({
    filters,
    onChange,
    onSearch,
    onReset,
    loading
}: Props) {
    function update(key: keyof EventFilters, value: string) {
        onChange({
            ...filters,
            [key]: value
        });
    }

    function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        onSearch();
    }

    return (
        <form onSubmit={submit} className="panel space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <label>
                    Event name
                    <input
                        className="field"
                        placeholder="Search events"
                        value={filters.name}
                        onChange={e => update("name", e.target.value)}
                    />
                </label>

                <label>
                    Venue
                    <input
                        className="field"
                        placeholder="City or location"
                        value={filters.venue}
                        onChange={e => update("venue", e.target.value)}
                    />
                </label>

                <label>
                    Category
                    <input
                        className="field"
                        placeholder="Music, Technology"
                        value={filters.category}
                        onChange={e => update("category", e.target.value)}
                    />
                </label>

                <label>
                    From date
                    <input
                        className="field"
                        type="date"
                        value={filters.dateFrom}
                        max={filters.dateTo || undefined}
                        onChange={e => update("dateFrom", e.target.value)}
                    />
                </label>

                <label>
                    To date
                    <input
                        className="field"
                        type="date"
                        value={filters.dateTo}
                        min={filters.dateFrom || undefined}
                        onChange={e => update("dateTo", e.target.value)}
                    />
                </label>

                <div className="grid grid-cols-2 gap-3">
                    <label>
                        Min price (₹)
                        <input
                            className="field"
                            type="number"
                            min="0"
                            step="0.01"
                            value={filters.minPrice}
                            onChange={e => {
                                update("minPrice", e.target.value);
                            }}
                        />
                    </label>

                    <label>
                        Max price (₹)
                        <input
                            className="field"
                            type="number"
                            min="0"
                            step="0.01"
                            value={filters.maxPrice}
                            onChange={e => {
                                update("maxPrice", e.target.value);
                            }}
                        />
                    </label>
                </div>
            </div>

            <div className="flex flex-wrap gap-3">
                <button className="btn" disabled={loading}>
                    {loading ? "Searching..." : "Search events"}
                </button>

                <button
                    className="btn-secondary"
                    type="button"
                    onClick={onReset}
                    disabled={loading}
                >
                    Reset filters
                </button>
            </div>
        </form>
    );
}
```

## 17. Event card

### `frontend/src/components/EventCard.tsx`

```tsx
import { Event } from "../types";
import { formatDate, formatPrice, isPast } from "../utils";

interface Props {
    event: Event;
    onBook: (event: Event) => void;
}

export default function EventCard({ event, onBook }: Props) {
    const past = isPast(event.startsAt);
    const soldOut = event.availableSeats === 0;

    return (
        <article className="panel flex flex-col">
            <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-blue-50 px-3
                    py-1 text-xs font-medium text-blue-700">
                    {event.category}
                </span>

                <span className="text-xs text-slate-500">
                    {event.code}
                </span>
            </div>

            <h2 className="mt-4 break-words text-xl font-bold">
                {event.name}
            </h2>

            <div className="mt-3 space-y-2 text-sm text-slate-600">
                <p>Venue: {event.venue}</p>
                <p>Date: {formatDate(event.startsAt)}</p>

                <p className={
                    soldOut ? "text-red-600" : "text-emerald-700"
                }>
                    {event.availableSeats} seats available
                </p>
            </div>

            <div className="mt-auto pt-5">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <p className="text-xl font-bold">
                            {formatPrice(event.price)}
                        </p>

                        <p className="text-xs text-slate-500">
                            Per ticket
                        </p>
                    </div>

                    <button
                        className="btn"
                        onClick={() => onBook(event)}
                        disabled={past || soldOut}
                    >
                        {past
                            ? "Event started"
                            : soldOut
                                ? "Sold out"
                                : "Book tickets"}
                    </button>
                </div>
            </div>
        </article>
    );
}
```

---

## 18. Booking dialog

The dialog will validate the quantity, show the estimated total and submit the booking request.

{@body const [demoCount,setDemoCount] = DIL.useState("2")}
{@body const demoQty=Number(demoCount)}
{@body const demoValid=Number.isSafeInteger(demoQty)&&demoQty>=1&&demoQty<=10}
<box border radius="xl" padding={4} gap={3}>
  <row align="center">
    <title size="lg">Book tickets</title>
    <spacer/>
    <icon name="ticket" color="secondary" size="lg"/>
  </row>
  **Tech Conference**
  <caption>Delhi · 10 seats available</caption>
  <divider/>
  <row>
    <text color="secondary">Price per ticket</text>
    <spacer/>
    **₹500**
  </row>
  <label>Number of tickets</label>
  <row align="center">
    <button color="secondary" variant="outline" uniform={true} disabled={demoQty<=1} onClick={()=>setDemoCount(String(Math.max(1,demoQty-1)))}><icon name="minus"/></button>
    <box flex={1}><input value={demoCount} inputType="number" onChange={setDemoCount}/></box>
    <button color="secondary" variant="outline" uniform={true} disabled={demoQty>=10} onClick={()=>setDemoCount(String(Math.min(10,demoQty+1)))}><icon name="plus"/></button>
  </row>
  {#if !demoValid}
    <text color="danger" size="sm">Enter a whole number between 1 and 10.</text>
  {/if}
  <divider/>
  <row align="center">
    **Estimated total**
    <spacer/>
    <title size="xl">{demoValid?"₹"+(demoQty*500).toLocaleString("en-IN"):"—"}</title>
  </row>
  <caption>Interactive UI illustration only. No real booking is submitted here.</caption>
</box>

### `frontend/src/components/BookingDialog.tsx`

```tsx
import { FormEvent, useEffect, useRef, useState } from "react";

import { Event, Booking } from "../types";
import { api } from "../api";
import {
    calculateTotal,
    errorMessage,
    formatPrice,
    isPast,
    isValidQuantity
} from "../utils";

interface Props {
    event: Event;
    token: string;
    onClose: () => void;
    onSuccess: (booking: Booking) => void;
}

export default function BookingDialog({
    event,
    token,
    onClose,
    onSuccess
}: Props) {
    const dialog = useRef<HTMLDialogElement>(null);

    const [quantity, setQuantity] = useState("1");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const count = Number(quantity);

    let total: number | null = null;

    const validQuantity = isValidQuantity(
        count,
        event.availableSeats
    );

    if (validQuantity) {
        try {
            total = calculateTotal(event.price, count);
        } catch {
            total = null;
        }
    }

    const canBook = validQuantity
        && total !== null
        && !isPast(event.startsAt);

    useEffect(() => {
        const element = dialog.current;

        element?.showModal();

        return () => {
            if (element?.open) {
                element.close();
            }
        };
    }, []);

    async function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!canBook || loading) {
            return;
        }

        setError("");
        setLoading(true);

        try {
            const booking = await api.book(
                token,
                event.id,
                count
            );

            onSuccess(booking);
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setLoading(false);
        }
    }

    return (
        <dialog
            ref={dialog}
            aria-labelledby="booking-title"
            className="m-auto w-[calc(100%-2rem)] max-w-md
                rounded-xl p-0 shadow-xl backdrop:bg-black/50"
            onCancel={e => {
                e.preventDefault();

                if (!loading) {
                    onClose();
                }
            }}
        >
            <form onSubmit={submit} className="space-y-5 p-6">
                <div className="flex items-center justify-between">
                    <h2 id="booking-title" className="text-xl font-bold">
                        Book tickets
                    </h2>

                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Close booking dialog"
                    >
                        Close
                    </button>
                </div>

                <div>
                    <p className="font-semibold">{event.name}</p>

                    <p className="text-sm text-slate-500">
                        {event.venue} · {event.availableSeats} seats available
                    </p>
                </div>

                {error && (
                    <div role="alert" className="error">
                        {error}
                    </div>
                )}

                <p className="text-sm">
                    Price per ticket: {formatPrice(event.price)}
                </p>

                <label>
                    Number of tickets
                    <input
                        className="field"
                        type="number"
                        min="1"
                        max={event.availableSeats}
                        step="1"
                        value={quantity}
                        onChange={e => setQuantity(e.target.value)}
                        disabled={loading}
                        required
                    />
                </label>

                {!validQuantity && (
                    <p className="text-sm text-red-600">
                        Enter a positive whole number within availability.
                    </p>
                )}

                {validQuantity && total === null && (
                    <p className="text-sm text-red-600">
                        The ticket total exceeds the supported limit.
                    </p>
                )}

                {isPast(event.startsAt) && (
                    <p className="text-sm text-red-600">
                        This event has already started.
                    </p>
                )}

                <div className="flex justify-between border-t pt-4">
                    <span className="font-medium">Estimated total</span>

                    <span className="text-xl font-bold">
                        {total === null ? "—" : formatPrice(total)}
                    </span>
                </div>

                <p className="text-xs text-slate-500">
                    Final price and availability are verified by the server.
                </p>

                <button
                    className="btn w-full"
                    disabled={!canBook || loading}
                >
                    {loading ? "Booking..." : "Confirm booking"}
                </button>
            </form>
        </dialog>
    );
}
```

The frontend total is an estimate until the backend confirms the booking. The success message will use the actual stored booking price.

---

## 19. Events list page

### `frontend/src/pages/EventsPage.tsx`

```tsx
import { useEffect, useRef, useState } from "react";

import { api } from "../api";
import { Event, Booking, EventFilters } from "../types";
import { useAuth } from "../context/AuthContext";

import SearchFilters from "../components/SearchFilters";
import EventCard from "../components/EventCard";
import BookingDialog from "../components/BookingDialog";

import {
    emptyFilters,
    errorMessage,
    formatPrice
} from "../utils";

export default function EventsPage() {
    const { session } = useAuth();
    const token = session?.token ?? "";

    const [events, setEvents] = useState<Event[]>([]);
    const [filters, setFilters] = useState<EventFilters>({
        ...emptyFilters
    });

    const appliedFilters = useRef<EventFilters | null>(null);
    const requestId = useRef(0);

    const [selected, setSelected] = useState<Event | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function load(search: EventFilters | null) {
        const id = ++requestId.current;

        setLoading(true);
        setError("");

        try {
            const result = search
                ? await api.searchEvents(token, search)
                : await api.listEvents(token);

            if (id === requestId.current) {
                setEvents(result);
                appliedFilters.current = search;
            }
        } catch (err) {
            if (id === requestId.current) {
                setError(errorMessage(err));
            }
        } finally {
            if (id === requestId.current) {
                setLoading(false);
            }
        }
    }

    useEffect(() => {
        void load(null);

        return () => {
            requestId.current++;
        };
    }, [token]);

    function search() {
        setSuccess("");
        void load({ ...filters });
    }

    function reset() {
        setFilters({ ...emptyFilters });
        setSuccess("");
        void load(null);
    }

    function bookingSucceeded(booking: Booking) {
        setSelected(null);

        setSuccess(
            `Booking confirmed: ${booking.ticketCount} ticket(s), ` +
            `${formatPrice(booking.totalPrice)} total.`
        );

        void load(appliedFilters.current);
    }

    return (
        <section className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">
                    Discover events
                </h1>

                <p className="mt-2 text-slate-600">
                    Find upcoming events and reserve your tickets.
                </p>
            </div>

            <SearchFilters
                filters={filters}
                onChange={setFilters}
                onSearch={search}
                onReset={reset}
                loading={loading}
            />

            {error && (
                <div className="error" role="alert">
                    {error}
                </div>
            )}

            {success && (
                <div className="success" role="status">
                    {success}
                </div>
            )}

            {loading ? (
                <p role="status" className="py-12 text-center text-slate-500">
                    Loading events...
                </p>
            ) : events.length === 0 ? (
                <div className="panel py-12 text-center">
                    <h2 className="font-semibold">No events found</h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Try changing your search filters.
                    </p>
                </div>
            ) : (
                <>
                    <p className="text-sm text-slate-500">
                        {events.length} event(s) found
                    </p>

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {events.map(event => (
                            <EventCard
                                key={event.id}
                                event={event}
                                onBook={setSelected}
                            />
                        ))}
                    </div>
                </>
            )}

            {selected && (
                <BookingDialog
                    key={selected.id}
                    event={selected}
                    token={token}
                    onClose={() => setSelected(null)}
                    onSuccess={bookingSucceeded}
                />
            )}
        </section>
    );
}
```

## 20. My bookings page

This page retrieves the authenticated user's booking history. It also loads event details so users can see event names, venues and whether cancellation is still permitted.

### `frontend/src/pages/MyBookingsPage.tsx`

```tsx
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../api";
import { Booking, Event } from "../types";
import { useAuth } from "../context/AuthContext";

import {
    errorMessage,
    formatDate,
    formatPrice,
    isPast
} from "../utils";

export default function MyBookingsPage() {
    const { session } = useAuth();
    const token = session?.token ?? "";

    const [bookings, setBookings] = useState<Booking[]>([]);
    const [events, setEvents] = useState<Record<string, Event>>({});
    const [loading, setLoading] = useState(true);
    const [cancelling, setCancelling] = useState<string | null>(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const requestId = useRef(0);

    async function load() {
        const id = ++requestId.current;

        setLoading(true);
        setError("");

        try {
            const [bookingList, eventList] = await Promise.all([
                api.listBookings(token),
                api.listEvents(token)
            ]);

            if (id !== requestId.current) {
                return;
            }

            const lookup: Record<string, Event> = {};

            for (const event of eventList) {
                lookup[event.id] = event;
            }

            setBookings(bookingList);
            setEvents(lookup);
        } catch (err) {
            if (id === requestId.current) {
                setError(errorMessage(err));
            }
        } finally {
            if (id === requestId.current) {
                setLoading(false);
            }
        }
    }

    useEffect(() => {
        void load();

        return () => {
            requestId.current++;
        };
    }, [token]);

    async function cancel(booking: Booking) {
        if (cancelling) {
            return;
        }

        const confirmed = window.confirm(
            "Cancel this booking? Your tickets will be released."
        );

        if (!confirmed) {
            return;
        }

        setCancelling(booking.id);
        setError("");
        setSuccess("");

        try {
            const updated = await api.cancelBooking(
                token,
                booking.id
            );

            setBookings(current =>
                current.map(item =>
                    item.id === updated.id ? updated : item
                )
            );

            setSuccess("Booking cancelled successfully.");
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setCancelling(null);
        }
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-bold">
                        My bookings
                    </h1>

                    <p className="mt-2 text-slate-600">
                        View your reservations and booking history.
                    </p>
                </div>

                <button
                    className="btn-secondary"
                    onClick={() => void load()}
                    disabled={loading || cancelling !== null}
                >
                    Refresh
                </button>
            </div>

            {error && (
                <div role="alert" className="error">{error}</div>
            )}

            {success && (
                <div role="status" className="success">{success}</div>
            )}

            {loading ? (
                <p role="status" className="py-12 text-center text-slate-500">
                    Loading bookings...
                </p>
            ) : bookings.length === 0 ? (
                <div className="panel py-12 text-center">
                    <h2 className="text-lg font-semibold">
                        No bookings yet
                    </h2>

                    <Link to="/events" className="btn mt-4">
                        Discover events
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {bookings.map(booking => {
                        const event = events[booking.eventId];

                        const canCancel =
                            booking.status === "CONFIRMED"
                            && !!event
                            && !isPast(event.startsAt);

                        return (
                            <article key={booking.id} className="panel">
                                <div className="flex flex-wrap
                                    items-start justify-between gap-3">

                                    <div>
                                        <h2 className="text-xl font-bold">
                                            {event?.name ?? "Event unavailable"}
                                        </h2>

                                        <p className="mt-1 text-sm text-slate-500">
                                            {event?.venue ?? "Venue unavailable"}
                                        </p>
                                    </div>

                                    <span className={
                                        "rounded-full px-3 py-1 text-xs font-semibold " +
                                        (booking.status === "CONFIRMED"
                                            ? "bg-emerald-50 text-emerald-700"
                                            : "bg-slate-100 text-slate-600")
                                    }>
                                        {booking.status}
                                    </span>
                                </div>

                                <dl className="mt-5 grid grid-cols-2
                                    gap-4 text-sm md:grid-cols-4">

                                    <div>
                                        <dt className="text-slate-500">Tickets</dt>
                                        <dd className="font-medium">
                                            {booking.ticketCount}
                                        </dd>
                                    </div>

                                    <div>
                                        <dt className="text-slate-500">Total price</dt>
                                        <dd className="font-medium">
                                            {formatPrice(booking.totalPrice)}
                                        </dd>
                                    </div>

                                    <div>
                                        <dt className="text-slate-500">Booked on</dt>
                                        <dd>{formatDate(booking.bookedAt)}</dd>
                                    </div>

                                    <div>
                                        <dt className="text-slate-500">Event starts</dt>
                                        <dd>
                                            {event
                                                ? formatDate(event.startsAt)
                                                : "Unavailable"}
                                        </dd>
                                    </div>
                                </dl>

                                <div className="mt-5 flex flex-wrap
                                    items-center justify-between gap-3 border-t pt-4">

                                    <p className="break-all text-xs text-slate-500">
                                        Booking ID: {booking.id}
                                    </p>

                                    {booking.status === "CANCELLED" ? (
                                        <span className="text-sm text-slate-500">
                                            Cancelled
                                        </span>
                                    ) : (
                                        <button
                                            className="btn-danger"
                                            disabled={!canCancel || cancelling !== null}
                                            onClick={() => void cancel(booking)}
                                        >
                                            {cancelling === booking.id
                                                ? "Cancelling..."
                                                : !canCancel
                                                    ? "Cancellation unavailable"
                                                    : "Cancel booking"}
                                        </button>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
```

Notice that `booking.totalPrice` is used instead of calculating the total again using the current event price. This preserves the booking-time price required by the brief.

---

## 21. Admin page — Create events and add seats

The admin page includes event creation, seat additions and event management. I have included editing and deletion as well, since those operations are already part of the backend brief.

### `frontend/src/pages/AdminPage.tsx`

```tsx
import { FormEvent, useEffect, useRef, useState } from "react";

import { api } from "../api";
import { Event } from "../types";
import { useAuth } from "../context/AuthContext";

import {
    errorMessage,
    formatDate,
    formatPrice,
    rupeesToPaise
} from "../utils";

const initialForm = {
    code: "",
    name: "",
    venue: "",
    category: "",
    startsAt: "",
    price: "",
    availableSeats: ""
};

function localDateTime(value: string): string {
    const date = new Date(value);

    const local = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
    );

    return local.toISOString().slice(0, 19);
}

export default function AdminPage() {
    const { session } = useAuth();
    const token = session?.token ?? "";

    const [events, setEvents] = useState<Event[]>([]);
    const [form, setForm] = useState({ ...initialForm });
    const [editingId, setEditingId] = useState<string | null>(null);

    const [selectedId, setSelectedId] = useState("");
    const [seats, setSeats] = useState("");

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const requestId = useRef(0);

    async function load() {
        const id = ++requestId.current;

        setLoading(true);

        try {
            const result = await api.listEvents(token);

            if (id === requestId.current) {
                setEvents(result);
            }
        } catch (err) {
            if (id === requestId.current) {
                setError(errorMessage(err));
            }
        } finally {
            if (id === requestId.current) {
                setLoading(false);
            }
        }
    }

    useEffect(() => {
        void load();

        return () => {
            requestId.current++;
        };
    }, [token]);

    function updateField(
        key: keyof typeof initialForm,
        value: string
    ) {
        setForm(current => ({
            ...current,
            [key]: value
        }));
    }

    function resetForm() {
        setForm({ ...initialForm });
        setEditingId(null);
    }

    function startEdit(event: Event) {
        setEditingId(event.id);

        setForm({
            code: event.code,
            name: event.name,
            venue: event.venue,
            category: event.category,
            startsAt: localDateTime(event.startsAt),
            price: (event.price / 100).toFixed(2),
            availableSeats: String(event.availableSeats)
        });

        setError("");
        setSuccess("");
    }

    async function saveEvent(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (busy) {
            return;
        }

        setError("");
        setSuccess("");
        setBusy(true);

        try {
            const data = {
                code: form.code.trim(),
                name: form.name.trim(),
                venue: form.venue.trim(),
                category: form.category.trim(),
                startsAt: new Date(form.startsAt).toISOString(),
                price: rupeesToPaise(form.price)
            };

            if (editingId) {
                const updated = await api.updateEvent(
                    token,
                    editingId,
                    data
                );

                setSuccess(`Updated ${updated.name}.`);
            } else {
                const availableSeats = Number(form.availableSeats);

                if (
                    !form.availableSeats.trim() ||
                    !Number.isSafeInteger(availableSeats) ||
                    availableSeats < 0
                ) {
                    throw new Error(
                        "Initial seats must be a non-negative whole number"
                    );
                }

                const created = await api.createEvent(token, {
                    ...data,
                    availableSeats
                });

                setSuccess(`Created ${created.name}.`);
            }

            resetForm();
            await load();
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    async function addSeats(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (busy) {
            return;
        }

        setError("");
        setSuccess("");

        const count = Number(seats);

        if (
            !selectedId ||
            !Number.isSafeInteger(count) ||
            count < 1
        ) {
            setError("Select an event and enter a positive whole number");
            return;
        }

        setBusy(true);

        try {
            const updated = await api.addSeats(
                token,
                selectedId,
                count
            );

            setSuccess(
                `${updated.name} now has ` +
                `${updated.availableSeats} available seats.`
            );

            setSeats("");
            await load();
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    async function deleteEvent(event: Event) {
        if (busy) {
            return;
        }

        if (!window.confirm(`Delete ${event.name}?`)) {
            return;
        }

        setError("");
        setSuccess("");
        setBusy(true);

        try {
            await api.deleteEvent(token, event.id);

            if (editingId === event.id) {
                resetForm();
            }

            if (selectedId === event.id) {
                setSelectedId("");
            }

            setSuccess(`${event.name} deleted.`);
            await load();
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    return (
        <section className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">
                    Admin dashboard
                </h1>

                <p className="mt-2 text-slate-600">
                    Manage events and ticket availability.
                </p>
            </div>

            {error && (
                <div role="alert" className="error">{error}</div>
            )}

            {success && (
                <div role="status" className="success">{success}</div>
            )}

            <div className="grid items-start gap-6 lg:grid-cols-2">
                <form onSubmit={saveEvent} className="panel space-y-4">
                    <h2 className="text-xl font-semibold">
                        {editingId ? "Edit event" : "Create event"}
                    </h2>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <label>
                            Event code
                            <input
                                className="field"
                                value={form.code}
                                onChange={e => {
                                    updateField("code", e.target.value);
                                }}
                                required
                            />
                        </label>

                        <label>
                            Event name
                            <input
                                className="field"
                                value={form.name}
                                onChange={e => {
                                    updateField("name", e.target.value);
                                }}
                                required
                            />
                        </label>

                        <label>
                            Venue
                            <input
                                className="field"
                                value={form.venue}
                                onChange={e => {
                                    updateField("venue", e.target.value);
                                }}
                                required
                            />
                        </label>

                        <label>
                            Category
                            <input
                                className="field"
                                value={form.category}
                                onChange={e => {
                                    updateField("category", e.target.value);
                                }}
                                required
                            />
                        </label>

                        <label className="sm:col-span-2">
                            Event start (local time)
                            <input
                                className="field"
                                type="datetime-local"
                                step="1"
                                value={form.startsAt}
                                onChange={e => {
                                    updateField("startsAt", e.target.value);
                                }}
                                required
                            />
                        </label>

                        <label>
                            Ticket price (₹)
                            <input
                                className="field"
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.price}
                                onChange={e => {
                                    updateField("price", e.target.value);
                                }}
                                required
                            />
                        </label>

                        {!editingId && (
                            <label>
                                Initial seats
                                <input
                                    className="field"
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={form.availableSeats}
                                    onChange={e => {
                                        updateField(
                                            "availableSeats",
                                            e.target.value
                                        );
                                    }}
                                    required
                                />
                            </label>
                        )}
                    </div>

                    <div className="flex gap-3">
                        <button className="btn" disabled={busy}>
                            {busy
                                ? "Saving..."
                                : editingId
                                    ? "Save changes"
                                    : "Create event"}
                        </button>

                        {editingId && (
                            <button
                                className="btn-secondary"
                                type="button"
                                disabled={busy}
                                onClick={resetForm}
                            >
                                Cancel edit
                            </button>
                        )}
                    </div>
                </form>

                <form onSubmit={addSeats} className="panel space-y-4">
                    <h2 className="text-xl font-semibold">
                        Add seats
                    </h2>

                    <label>
                        Select event
                        <select
                            className="field"
                            value={selectedId}
                            onChange={e => setSelectedId(e.target.value)}
                            required
                        >
                            <option value="">Choose an event</option>

                            {events.map(event => (
                                <option key={event.id} value={event.id}>
                                    {event.name} — {event.availableSeats} seats
                                </option>
                            ))}
                        </select>
                    </label>

                    <label>
                        Additional seats
                        <input
                            className="field"
                            type="number"
                            min="1"
                            step="1"
                            value={seats}
                            onChange={e => setSeats(e.target.value)}
                            required
                        />
                    </label>

                    <button
                        className="btn"
                        disabled={busy || !selectedId}
                    >
                        {busy ? "Processing..." : "Add seats"}
                    </button>
                </form>
            </div>

            <div className="panel">
                <h2 className="mb-4 text-xl font-semibold">
                    Manage events
                </h2>

                {loading ? (
                    <p role="status" className="text-slate-500">
                        Loading events...
                    </p>
                ) : events.length === 0 ? (
                    <p className="text-slate-500">
                        No events have been created.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-600">
                                <tr>
                                    <th className="p-3">Code</th>
                                    <th className="p-3">Event</th>
                                    <th className="p-3">Starts</th>
                                    <th className="p-3">Price</th>
                                    <th className="p-3">Seats</th>
                                    <th className="p-3">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {events.map(event => (
                                    <tr
                                        key={event.id}
                                        className="border-t border-slate-100"
                                    >
                                        <td className="p-3">{event.code}</td>

                                        <td className="p-3 font-medium">
                                            {event.name}
                                        </td>

                                        <td className="p-3 whitespace-nowrap">
                                            {formatDate(event.startsAt)}
                                        </td>

                                        <td className="p-3 whitespace-nowrap">
                                            {formatPrice(event.price)}
                                        </td>

                                        <td className="p-3">
                                            {event.availableSeats}
                                        </td>

                                        <td className="p-3">
                                            <div className="flex gap-2">
                                                <button
                                                    className="btn-secondary"
                                                    disabled={busy}
                                                    onClick={() => startEdit(event)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="btn-danger"
                                                    disabled={busy}
                                                    onClick={() => {
                                                        void deleteEvent(event);
                                                    }}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
}
```

The edit form intentionally excludes direct seat modification. Inventory can only be increased through the dedicated add-seats operation.

---

## 22. Application routing

### `frontend/src/App.tsx`

```tsx
import {
    Navigate,
    Route,
    Routes,
    Link
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import EventsPage from "./pages/EventsPage";
import MyBookingsPage from "./pages/MyBookingsPage";
import AdminPage from "./pages/AdminPage";

export default function App() {
    const { session } = useAuth();

    return (
        <div className="min-h-screen">
            <Navbar />

            <main className="mx-auto max-w-7xl px-5 py-8">
                <Routes>
                    <Route
                        path="/"
                        element={
                            <Navigate
                                to={session ? "/events" : "/login"}
                                replace
                            />
                        }
                    />

                    <Route path="/login" element={<LoginPage />} />

                    <Route
                        path="/register"
                        element={<RegisterPage />}
                    />

                    <Route element={<ProtectedRoute />}>
                        <Route
                            path="/events"
                            element={<EventsPage />}
                        />

                        <Route
                            path="/bookings"
                            element={<MyBookingsPage />}
                        />
                    </Route>

                    <Route
                        element={<ProtectedRoute adminOnly />}
                    >
                        <Route
                            path="/admin"
                            element={<AdminPage />}
                        />
                    </Route>

                    <Route
                        path="*"
                        element={
                            <div className="panel text-center">
                                <h1 className="text-2xl font-bold">
                                    Page not found
                                </h1>

                                <Link to="/" className="btn mt-4">
                                    Return home
                                </Link>
                            </div>
                        }
                    />
                </Routes>
            </main>
        </div>
    );
}
```

### `frontend/src/main.tsx`

```tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import { AuthProvider } from "./context/AuthContext";

import "./index.css";

ReactDOM.createRoot(
    document.getElementById("root")!
).render(
    <React.StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <App />
            </AuthProvider>
        </BrowserRouter>
    </React.StrictMode>
);
```

---

## 23. Start the full-stack application

Open two terminals.

**Terminal 1 — Backend**

```bash
cd backend
npm install
npm test
npm run build
npm run dev
```

**Terminal 2 — Frontend**

```bash
cd frontend
npm install
npm test
npm run build
npm run dev
```

| Application | URL |
|---|---|
| React frontend | [http://localhost:5173](http://localhost:5173) |
| Express backend | [http://localhost:3000](http://localhost:3000) |
| Health check | [http://localhost:3000/health](http://localhost:3000/health) |

Both servers must be running for the frontend to work.

Commit the frontend only after completing the local checks.

```bash
git add frontend

git commit \
-m "feat: implement React frontend for event booking and administration" \
-m "Co-authored-by: ChatGPT <noreply@openai.com>"
```

---

# 24. Project README

Create the following file at the root of the project.

### `README.md`

<WritingBlock id="82741" variant="document"># Event Ticket Booking System

A full-stack event ticket booking application that allows users to discover events, reserve tickets, view their booking history and cancel reservations. Administrators can create, update and delete events and manage ticket availability.

The application follows a test-first development approach, with business rules enforced in the backend and database rather than relying solely on frontend validation.

## Features

### User

- Register and log in using JWT authentication.
- Browse available events.
- Search by event name, venue, category, date range and price range.
- Book tickets based on seat availability.
- View personal booking history.
- Cancel confirmed bookings before an event starts.

### Administrator

- Create events with unique event codes.
- Update existing event information.
- Delete events without booking history.
- Add seats to existing events.
- View event information and current ticket availability.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript |
| Styling | Tailwind CSS |
| Build tool | Vite |
| Backend | Node.js, TypeScript, Express |
| Database | SQLite, better-sqlite3 |
| Authentication | JWT |
| Password hashing | Node.js scrypt |
| Testing | Vitest, Supertest |
| Version control | Git |

## Project Structure

```text
event-ticket-booking/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── repositories/
│   │   ├── services/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── scripts/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── api.ts
│   │   ├── types.ts
│   │   └── utils.ts
│   ├── tests/
│   └── package.json
├── .githooks/
│   └── commit-msg
└── README.md
```

## Local Setup

### Prerequisites

- Node.js 22 or later
- npm
- Git

SQLite is included through the backend's database dependency. A separate database server is not required.

### Backend Setup

From the project root:

```bash
cd backend
npm install
cp .env.example .env
```

Generate a random JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Configure `.env` with the following environment variables:

- `PORT`: 3000
- `DATABASE_PATH`: ./database.sqlite
- `JWT_SECRET`: The randomly generated secret

The SQLite database and its tables are initialized automatically when the application starts.

Run the backend tests and build:

```bash
npm test
npm run build
```

Start the development server:

```bash
npm run dev
```

The backend runs at http://localhost:3000.

The `/health` endpoint can be used to verify that the server is running.

### Create an Administrator

Public registration always creates regular user accounts. Administrator accounts must be provisioned locally.

From the backend directory, using macOS Zsh:

```bash
read -s "ADMIN_PASSWORD?Enter admin password: "
echo
export ADMIN_PASSWORD
npm run admin:create
unset ADMIN_PASSWORD
```

Enter the administrator's name and email when prompted.

The administrator can then log in through the same login page as regular users.

### Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
npm install
npm test
npm run build
npm run dev
```

Open http://localhost:5173 in your browser.

Vite forwards requests beginning with `/api` to the backend running on port 3000.

### Using the Application

1. Register a regular user account.
2. Log in with the locally created administrator account.
3. Create an event with a future start date and available seats.
4. Log out and log in as the regular user.
5. Search for the event and book tickets.
6. Open My Bookings to view or cancel the reservation.
7. Log in as the administrator to manage events or add seats.

## API Reference

| Method | Endpoint | Access |
|---|---|---|
| GET | `/health` | Public |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/events` | Authenticated |
| GET | `/api/events/search` | Authenticated |
| GET | `/api/events/:id` | Authenticated |
| POST | `/api/events` | Admin |
| PUT | `/api/events/:id` | Admin |
| DELETE | `/api/events/:id` | Admin |
| POST | `/api/events/:id/add-seats` | Admin |
| POST | `/api/bookings` | Authenticated |
| GET | `/api/bookings` | Authenticated |
| POST | `/api/bookings/:id/cancel` | Booking owner |

Protected endpoints require an Authorization header containing a Bearer JWT.

### Event Search

The search endpoint supports the following optional query parameters:

- `name`
- `venue`
- `category`
- `dateFrom`
- `dateTo`
- `minPrice`
- `maxPrice`

Multiple filters can be combined. Date and price ranges are inclusive.

### Booking Request

```json
{
  "eventId": "event-id",
  "ticketCount": 3
}
```

The server determines the booking owner from the JWT and calculates the total price using the current event price.

### Add Seats Request

```json
{
  "seats": 20
}
```

Only administrators can add seats.

### Monetary Values

API price values are expressed in integer paise. For example, a ticket costing ₹500 is represented as `50000`.

The frontend converts these amounts into rupees for display.

## Business Rules

- Event codes must be unique during both creation and update.
- Ticket quantities must be positive whole numbers.
- Users cannot book more tickets than are available.
- Events that have already started cannot be booked.
- Invalid booking requests must not change seat availability.
- Each booking stores the user, event, quantity, total price, booking datetime and status.
- Only the booking owner can cancel a reservation.
- Cancellation is allowed only before the event starts.
- A booking cannot be cancelled twice.
- Successful cancellation restores the reserved tickets to available seats.
- Only administrators can create, update or delete events and add seats.
- Users can access only their own booking history.

## Design Decisions

### Layered Backend Architecture

The backend is divided into routes, services and repositories.

Routes handle HTTP requests and responses. Services enforce business rules. Repositories handle database operations using parameterized SQL queries.

Separating these responsibilities makes the application easier to understand, test and maintain.

### SQLite

SQLite was selected because it is lightweight and does not require a separate database server. It supports transactions, foreign keys and uniqueness constraints, which are important for ticket inventory management.

### Transactional Booking and Cancellation

Booking creation deducts seats and inserts a booking record within the same database transaction.

Cancellation changes the booking status and restores seats within a single transaction.

Immediate transactions serialize competing SQLite writers. Conditional database updates provide additional protection against overselling and repeated cancellation.

If an operation fails, the transaction rolls back rather than leaving the database in an inconsistent state.

### Price Snapshots

Each booking stores its total price at booking time. Updating an event's price does not change the cost recorded for previous bookings.

Integer monetary values are used to avoid common floating-point rounding problems.

### Authentication and Authorization

Passwords are hashed using scrypt with a unique random salt.

JWT authentication verifies token signatures, expiration and account information. Role-based authorization restricts administrative operations.

The frontend uses session storage to retain authentication during the browser-tab session. Frontend route guards are used for navigation, while the backend is responsible for enforcing permissions.

### Event Deletion

Events with booking history cannot be deleted. This prevents orphaned bookings and preserves historical records.

### Event Updates and Seat Management

Event updates use the PUT endpoint required by the project brief. The implementation supports updating selected event fields.

Available seats are excluded from general event updates. Seat additions are handled through a dedicated administrator-only endpoint.

### Date Handling

The backend stores timestamps as ISO 8601 UTC strings. The frontend displays dates in the user's local timezone and converts local date search boundaries into UTC before sending requests.

## Testing

The backend test suite covers:

- Event creation, retrieval, update and deletion.
- Duplicate event codes.
- Search filters and invalid search ranges.
- Administrator-only operations.
- Registration, password hashing and login.
- JWT authentication and role validation.
- Ticket quantity and availability validation.
- Booking-time price preservation.
- Booking cancellation, ownership and time restrictions.
- User-specific booking history.
- Database constraints and transaction rollback.
- Overlapping booking and cancellation HTTP requests.

Run backend tests:

```bash
cd backend
npm test
```

Run backend coverage:

```bash
npm run test:coverage
```

The frontend unit tests cover ticket quantity validation, price conversions, total calculations and date range boundaries.

Run frontend tests:

```bash
cd frontend
npm test
```

Manual frontend acceptance checks include registration, login, searching, booking, cancellation, administrator access and event management.

## Git Commit Convention

Every commit must include the following exact AI co-author trailer:

```text
Co-authored-by: ChatGPT <noreply@openai.com>
```

Enable the repository's commit message hook from the project root:

```bash
chmod +x .githooks/commit-msg
git config core.hooksPath .githooks
```

Example commit:

```bash
git commit \
-m "feat: implement ticket booking validation" \
-m "Co-authored-by: ChatGPT <noreply@openai.com>"
```

The hook checks for the required trailer before accepting a local commit.

## My AI Usage

I used ChatGPT as an AI-assisted development tool while working on this project.

ChatGPT was used to help break down the requirements, create the test plan, generate initial test cases, structure the backend architecture and draft implementation code for the backend and frontend.

It also assisted with SQLite transaction design, JWT authentication, input validation, error handling, API alignment and documentation.

AI-generated code and suggestions form a substantial part of the initial implementation. They require review and local testing before submission. In particular, the booking and cancellation transactions, authentication rules and API compatibility must be verified against the project requirements.

ChatGPT's contributions are acknowledged using the required co-author trailer in Git commits.

## Known Limitations

- Authentication uses short-lived access tokens without a refresh-token mechanism.
- Session storage is accessible to frontend JavaScript.
- Production authentication rate limiting is not implemented.
- Database schema initialization is used instead of versioned migrations.
- Automated browser end-to-end tests are not included.
- The application reserves tickets but does not integrate an online payment gateway.
- The Vite proxy is intended for local development. Production deployment requires appropriate API routing and HTTPS configuration.
- Multi-process concurrency testing requires additional verification.

## Verification

The backend and frontend source code and test cases have been prepared. Local test execution, TypeScript compilation and manual acceptance testing must be completed before submission.</WritingBlock>

---

# 25. Final project checklist

{@body const tasks=["Create all backend files from Prompts 1 and 2","Apply corrected API routes from Prompt 4","Update existing integration test endpoints","Enable the Git commit-message hook","Create all frontend files from Prompt 3","Add the root README.md","Install backend and frontend dependencies","Run backend tests and TypeScript build","Run frontend tests and production build","Create an administrator account","Test registration and login manually","Test event creation and search","Test booking and seat deduction","Test cancellation and seat restoration","Verify every Git commit contains the AI co-author trailer"]}
{@body const [done,setDone]=DIL.useState(tasks.map(()=>false))}
<card gap={3}>
  <row align="center">
    <title>Submission checklist</title>
    <spacer/>
    <caption>{done.filter(Boolean).length} of {tasks.length} complete</caption>
  </row>
  <box height="7px" background="surface-tertiary" radius="full" clip={true}>
    <box height="7px" radius="full" background="#16a34a" width={`${done.filter(Boolean).length/tasks.length*100}%`}/>
  </box>
  {#each tasks as task,i}
    <checkbox key={i} checked={done[i]} onChange={checked=>setDone(old=>old.map((v,j)=>j===i?checked:v))} lineThrough={done[i]}>{task}</checkbox>
  {/each}
  <button block={true} variant="outline" color="secondary" onClick={()=>setDone(tasks.map(()=>false))}>Reset checklist</button>
</card>

## 26. Verify Git co-author compliance

Run this command from the project root to identify existing commits missing the required trailer.

```bash
git rev-list --all | while read -r commit; do
    if ! git show -s --format=%B "$commit" \
        | git interpret-trailers --parse \
        | grep -Fxq 'Co-authored-by: ChatGPT <noreply@openai.com>'
    then
        git show -s --format='%h %s' "$commit"
    fi
done
```

If this prints any commits, those commits do not contain the required trailer. If it prints nothing, the commits inspected contain it.

## Final completion status

| Requirement | Status |
|---|---|
| Prompt 1 — Event backend | <text color="success">Code provided</text> |
| Prompt 2 — Complete backend | <text color="success">Code provided</text> |
| Prompt 3 — React frontend | <text color="success">Code provided</text> |
| Prompt 3 — README | <text color="success">Provided</text> |
| Prompt 4 — API alignment | <text color="success">Implemented in supplied code</text> |
| AI co-author commit hook | <text color="success">Provided</text> |
| Automated test execution | <text color="warning">Not executed</text> |
| Backend and frontend builds | <text color="warning">Not verified</text> |
| Actual Git repository changes | <text color="warning">Not performed</text> |

**Prompts 3 and 4 are complete at the source-code level.** All frontend files, the corrected event router, replacement event API tests, commit hook and README have been supplied.

The two existing booking and security test files require the exact substitutions specified in Section 4 rather than complete replacements. The dependency versions have not been checked against current releases, and the application has not been compiled or executed. The project should not be described as fully tested or ready for submission until those checks pass.

---

## assistant

## 4. RED phase — Corrected API tests

Replace the existing event route test file with this version. Repository and service tests remain unchanged.

### `backend/tests/event.routes.test.ts`

```typescript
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
```

In the two other existing test files, make these exact replacements:

| File | Replace | With |
|---|---|---|
| `booking.routes.test.ts` | `${eventId}/seats` | `${eventId}/add-seats` |
| `booking.routes.test.ts` | `.send({ count: 5 })` | `.send({ seats: 5 })` |
| `security.test.ts` | `${created.id}/seats` | `${created.id}/add-seats` |
| `security.test.ts` | `.send({ count: 1 })` | `.send({ seats: 1 })` |

These are limited edits to previously supplied test files; all remaining test cases stay intact.

---

## 5. GREEN phase — Corrected event routes

### `backend/src/routes/event.routes.ts`

Complete replacement file:

```typescript
import {
    Router,
    Request,
    Response,
    NextFunction
} from "express";

import { EventService } from "../services/event.service";
import { UserRepository } from "../repositories/user.repository";
import {
    authenticate,
    requireAdmin
} from "../middleware/auth.middleware";
import { AppError } from "../utils/app-error";

function parsePrice(value: unknown, field: string): number {
    if (typeof value !== "string" || !/^\d+$/.test(value)) {
        throw new AppError(
            400,
            `${field} must be a non-negative whole number`
        );
    }

    const price = Number(value);

    if (!Number.isSafeInteger(price)) {
        throw new AppError(400, `${field} is out of range`);
    }

    return price;
}

export function createEventRouter(
    service: EventService,
    jwtSecret: string,
    users: UserRepository
): Router {
    const router = Router();

    router.use(authenticate(jwtSecret, users));

    router.get("/", (req, res, next) => {
        try {
            res.status(200).json(service.search({}));
        } catch (error) {
            next(error);
        }
    });

    router.get("/search", (req, res, next) => {
        try {
            const filters: Record<string, unknown> = {};

            const fields = [
                "name",
                "venue",
                "category",
                "dateFrom",
                "dateTo"
            ];

            for (const field of fields) {
                if (req.query[field] !== undefined) {
                    filters[field] = req.query[field];
                }
            }

            if (req.query.minPrice !== undefined) {
                filters.minPrice = parsePrice(
                    req.query.minPrice,
                    "minPrice"
                );
            }

            if (req.query.maxPrice !== undefined) {
                filters.maxPrice = parsePrice(
                    req.query.maxPrice,
                    "maxPrice"
                );
            }

            res.status(200).json(service.search(filters));
        } catch (error) {
            next(error);
        }
    });

    router.get("/:id", (req, res, next) => {
        try {
            res.status(200).json(
                service.getById(req.params.id)
            );
        } catch (error) {
            next(error);
        }
    });

    router.post("/", requireAdmin, (req, res, next) => {
        try {
            res.status(201).json(service.create(req.body));
        } catch (error) {
            next(error);
        }
    });

    router.put("/:id", requireAdmin, (req, res, next) => {
        try {
            res.status(200).json(
                service.update(req.params.id, req.body)
            );
        } catch (error) {
            next(error);
        }
    });

    router.delete("/:id", requireAdmin, (req, res, next) => {
        try {
            service.delete(req.params.id);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    });

    router.post(
        "/:id/add-seats",
        requireAdmin,
        (req: Request, res: Response, next: NextFunction) => {
            try {
                const event = service.addSeats(
                    req.params.id,
                    req.body?.seats
                );

                res.status(200).json(event);
            } catch (error) {
                next(error);
            }
        }
    );

    return router;
}
```

The existing `app.ts` already mounts this router at `/api/events`, so no application-level routing changes are necessary.

## 6. Mandatory AI co-author trailer

Every commit must end with the following exact trailer:

```text
Co-authored-by: ChatGPT <noreply@openai.com>
```

### `.githooks/commit-msg`

Create this file at the project root, not inside the backend.

```sh
#!/bin/sh

trailer='Co-authored-by: ChatGPT <noreply@openai.com>'

if ! git interpret-trailers --parse < "$1" | grep -Fxq "$trailer"; then
    printf '\n%s\n' "Commit rejected."
    printf '%s\n' "Required AI co-author trailer:"
    printf '%s\n' "$trailer"
    exit 1
fi
```

Enable the Git hook:

```bash
chmod +x .githooks/commit-msg
git config core.hooksPath .githooks
```

All subsequent commits must use this format:

```bash
git add .

git commit \
-m "fix: align event endpoints with the project brief" \
-m "Co-authored-by: ChatGPT <noreply@openai.com>"
```

The hook enforces the requirement locally once enabled. It does not retroactively modify existing commits or prevent someone from deliberately bypassing local hooks.

If you already created the earlier commits without the trailer, their history needs to be corrected separately before submission.

---



---

## assistant

# Prompt 3 — React + Tailwind frontend

The frontend will now use the corrected API contract from Prompt 4.

## 7. Frontend architecture

The application will contain five main screens.

<box border radius="xl" padding={3} gap={3}>
  <svg viewBox="0 0 340 216" width="100%">
    <rect x="1" y="1" width="338" height="214" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>
    <rect x="1" y="1" width="338" height="33" rx="8" fill="#172554"/>
    <text x="12" y="21" fontSize="11" fontWeight="bold" fill="white">EventHub</text>
    <text x="151" y="21" fontSize="8" fill="white">Events</text>
    <text x="190" y="21" fontSize="8" fill="white">My Bookings</text>
    <text x="251" y="21" fontSize="8" fill="white">Admin</text>
    <text x="290" y="21" fontSize="8" fill="white">Logout</text>
    <text x="13" y="54" fontSize="14" fontWeight="bold" fill="#0f172a">Discover events</text>
    {#each ["Event name","Venue","Category"] as item,i}
      <rect x={13+i*105} y="65" width="99" height="19" rx="3" fill="white" stroke="#cbd5e1"/>
      <text x={18+i*105} y="77" fontSize="8" fill="#64748b">{item}</text>
    {/each}
    {#each ["From date","To date","Price range"] as item,i}
      <rect x={13+i*105} y="91" width="99" height="18" rx="3" fill="white" stroke="#cbd5e1"/>
      <text x={18+i*105} y="103" fontSize="8" fill="#64748b">{item}</text>
    {/each}
    {#each ["Tech Conference","Music Festival","AI Summit"] as item,i}
      <rect x={13+i*105} y="122" width="99" height="82" rx="5" fill="white" stroke="#cbd5e1"/>
      <text x={20+i*105} y="139" fontSize="8.5" fontWeight="bold" fill="#0f172a">{item}</text>
      <text x={20+i*105} y="152" fontSize="8" fill="#64748b">{["Delhi","Mumbai","Bengaluru"][i]}</text>
      <text x={20+i*105} y="165" fontSize="9" fontWeight="bold" fill="#0f172a">{["₹500","₹800","₹1,200"][i]}</text>
      <rect x={20+i*105} y="178" width="85" height="18" rx="3" fill="#2563eb"/>
      <text x={62+i*105} y="190" textAnchor="middle" fontSize="8" fill="white">Book tickets</text>
    {/each}
  </svg>
  <caption>Proposed events page layout — illustrative wireframe.</caption>
  <divider/>
  <grid columns={2} gap={3}>
    <grid-item>
      <row align="start">
        <icon name="log-in" color="secondary" size="lg"/>
        <box flex={1} gap=1>
          **Login**
          <caption>JWT authentication</caption>
        </box>
      </row>
    </grid-item>
    <grid-item>
      <row align="start">
        <icon name="user-plus" color="secondary" size="lg"/>
        <box flex={1} gap=1>
          **Register**
          <caption>Create user account</caption>
        </box>
      </row>
    </grid-item>
    <grid-item>
      <row align="start">
        <icon name="calendar-days" color="secondary" size="lg"/>
        <box flex={1} gap=1>
          **Events**
          <caption>Search and book tickets</caption>
        </box>
      </row>
    </grid-item>
    <grid-item>
      <row align="start">
        <icon name="ticket" color="secondary" size="lg"/>
        <box flex={1} gap=1>
          **My bookings**
          <caption>History and cancellation</caption>
        </box>
      </row>
    </grid-item>
    <grid-item>
      <row align="start">
        <icon name="shield-check" color="secondary" size="lg"/>
        <box flex={1} gap=1>
          **Admin**
          <caption>Create events and add seats</caption>
        </box>
      </row>
    </grid-item>
  </grid>
</box>

### Technology choices

React, TypeScript, Vite, Tailwind CSS 3, React Router and the native Fetch API. No Redux or Axios is necessary for a project of this size.

For authentication, the JWT will be kept in session storage. This allows page refreshes while avoiding persistence across closed tabs. It is a reasonable take-home implementation, although an HttpOnly cookie-based design would provide stronger protection against token theft through JavaScript in production.

## 8. Frontend directory structure

```text
frontend/
├── package.json
├── index.html
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.cjs
├── postcss.config.cjs
├── .gitignore
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── api.ts
│   ├── types.ts
│   ├── utils.ts
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── ProtectedRoute.tsx
│   │   ├── EventCard.tsx
│   │   ├── BookingDialog.tsx
│   │   └── SearchFilters.tsx
│   └── pages/
│       ├── LoginPage.tsx
│       ├── RegisterPage.tsx
│       ├── EventsPage.tsx
│       ├── MyBookingsPage.tsx
│       └── AdminPage.tsx
└── tests/
    └── utils.test.ts
```

## 9. Frontend tests first

These tests cover the client-side validation and price calculations. Server-side validation remains authoritative.

### `frontend/tests/utils.test.ts`

```typescript
import { describe, expect, it } from "vitest";

import {
    isValidQuantity,
    calculateTotal,
    rupeesToPaise,
    dateRangeBoundary
} from "../src/utils";

describe("Ticket quantity", () => {
    it("accepts one ticket", () => {
        expect(isValidQuantity(1, 10)).toBe(true);
    });

    it("accepts all available seats", () => {
        expect(isValidQuantity(10, 10)).toBe(true);
    });

    it.each([0, -1, 1.5, 11, NaN, Infinity])(
        "rejects invalid ticket count %s",
        (count) => {
            expect(isValidQuantity(count, 10)).toBe(false);
        }
    );

    it("rejects bookings when sold out", () => {
        expect(isValidQuantity(1, 0)).toBe(false);
    });
});

describe("Price calculation", () => {
    it("calculates totals in paise", () => {
        expect(calculateTotal(50000, 3)).toBe(150000);
    });

    it("supports free tickets", () => {
        expect(calculateTotal(0, 3)).toBe(0);
    });

    it("rejects unsafe totals", () => {
        expect(() => {
            calculateTotal(Number.MAX_SAFE_INTEGER, 2);
        }).toThrow();
    });

    it("converts rupees to paise", () => {
        expect(rupeesToPaise("500.25")).toBe(50025);
        expect(rupeesToPaise("0")).toBe(0);
        expect(rupeesToPaise("0.29")).toBe(29);
    });

    it.each(["-1", "", "abc", "1.234", "1e3"])(
        "rejects invalid money input %s",
        (value) => {
            expect(() => rupeesToPaise(value)).toThrow();
        }
    );
});

describe("Search dates", () => {
    it("includes the beginning of the selected day", () => {
        const date = "2027-01-15";

        expect(dateRangeBoundary(date, false)).toBe(
            new Date(`${date}T00:00:00.000`).toISOString()
        );
    });

    it("includes the entire final day", () => {
        const date = "2027-01-15";

        expect(dateRangeBoundary(date, true)).toBe(
            new Date(`${date}T23:59:59.999`).toISOString()
        );
    });
});
```

### Additional frontend acceptance test plan

| Feature | Expected behaviour |
|---|---|
| Unauthenticated visit to events | Redirect to login |
| Successful login | Navigate to events |
| Invalid login | Display backend error |
| Search submission | Send filters to `/api/events/search` |
| Search reset | Restore all events |
| Sold-out or past event | Disable booking button |
| Invalid booking quantity | Disable confirmation |
| Successful booking | Refresh event availability |
| Failed booking | Display error without claiming success |
| My bookings | Display only authenticated user's records |
| Cancel booking | Update status and available seats |
| Cancelled or past booking | Disable cancellation |
| Regular user visits admin URL | Access denied |
| Admin creates event | Display newly created event |
| Admin adds seats | Refresh availability |
| Expired token | Clear session and redirect to login |

These UI acceptance cases are a manual verification plan, not automated browser tests.

---

## 10. Frontend configuration

### `frontend/package.json`

```json
{
  "name": "event-ticket-booking-frontend",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "engines": {
    "node": ">=22"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.28.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.4.1",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.5.3",
    "tailwindcss": "^3.4.17",
    "typescript": "^5.8.0",
    "vite": "^6.3.0",
    "vitest": "^3.2.0"
  }
}
```

### `frontend/tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "noEmit": true
  },
  "include": ["src", "tests", "vite.config.ts"]
}
```

### `frontend/vite.config.ts`

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
        strictPort: true,
        proxy: {
            "/api": {
                target: "http://localhost:3000",
                changeOrigin: true
            }
        }
    },
    preview: {
        proxy: {
            "/api": {
                target: "http://localhost:3000",
                changeOrigin: true
            }
        }
    }
});
```

The Vite proxy forwards frontend API requests to Express during local development. This avoids needing a separate CORS configuration.

### `frontend/tailwind.config.cjs`

```javascript
module.exports = {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}"
    ],
    theme: {
        extend: {}
    },
    plugins: []
};
```

### `frontend/postcss.config.cjs`

```javascript
module.exports = {
    plugins: {
        tailwindcss: {},
        autoprefixer: {}
    }
};
```

### `frontend/index.html`

```html
<!doctype html>
<html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta
            name="viewport"
            content="width=device-width, initial-scale=1.0"
        />
        <meta
            name="description"
            content="Discover events and book tickets."
        />
        <title>EventHub | Ticket Booking</title>
    </head>
    <body>
        <div id="root"></div>
        <script type="module" src="/src/main.tsx"></script>
    </body>
</html>
```

### `frontend/.gitignore`

```gitignore
node_modules/
dist/
coverage/
.env
.env.local
```

---



---

## assistant

## 11. Types and utility functions

### `frontend/src/types.ts`

```typescript
export type UserRole = "USER" | "ADMIN";

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    createdAt: string;
}

export interface AuthSession {
    token: string;
    user: User;
}

export interface Event {
    id: string;
    code: string;
    name: string;
    venue: string;
    category: string;
    startsAt: string;
    price: number;
    availableSeats: number;
    createdAt: string;
    updatedAt: string;
}

export interface Booking {
    id: string;
    userId: string;
    eventId: string;
    ticketCount: number;
    totalPrice: number;
    bookedAt: string;
    status: "CONFIRMED" | "CANCELLED";
}

export interface EventFilters {
    name: string;
    venue: string;
    category: string;
    dateFrom: string;
    dateTo: string;
    minPrice: string;
    maxPrice: string;
}

export interface CreateEventInput {
    code: string;
    name: string;
    venue: string;
    category: string;
    startsAt: string;
    price: number;
    availableSeats: number;
}

export type UpdateEventInput = Partial<
    Omit<CreateEventInput, "availableSeats">
>;
```

### `frontend/src/utils.ts`

```typescript
import { EventFilters } from "./types";

export const emptyFilters: EventFilters = {
    name: "",
    venue: "",
    category: "",
    dateFrom: "",
    dateTo: "",
    minPrice: "",
    maxPrice: ""
};

export function formatPrice(paise: number): string {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(paise / 100);
}

export function formatDate(value: string): string {
    return new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
    });
}

export function isPast(value: string): boolean {
    return Date.parse(value) <= Date.now();
}

export function isValidQuantity(
    count: number,
    availableSeats: number
): boolean {
    return Number.isSafeInteger(count)
        && count >= 1
        && count <= availableSeats;
}

export function calculateTotal(
    price: number,
    count: number
): number {
    const total = price * count;

    if (
        !Number.isSafeInteger(price) ||
        !Number.isSafeInteger(count) ||
        price < 0 ||
        count < 1 ||
        !Number.isSafeInteger(total)
    ) {
        throw new Error("Invalid ticket total");
    }

    return total;
}

export function rupeesToPaise(value: string): number {
    const text = value.trim();

    if (!/^\d+(?:\.\d{1,2})?$/.test(text)) {
        throw new Error(
            "Enter a valid price with up to two decimal places"
        );
    }

    const [whole, fraction = ""] = text.split(".");

    const paise = BigInt(whole) * 100n
        + BigInt(fraction.padEnd(2, "0"));

    if (paise > BigInt(Number.MAX_SAFE_INTEGER)) {
        throw new Error("Price is out of range");
    }

    return Number(paise);
}

export function dateRangeBoundary(
    value: string,
    endOfDay: boolean
): string {
    const time = endOfDay
        ? "23:59:59.999"
        : "00:00:00.000";

    return new Date(`${value}T${time}`).toISOString();
}

export function errorMessage(error: unknown): string {
    return error instanceof Error
        ? error.message
        : "Something went wrong";
}
```

## 12. Central API client

All frontend network requests pass through this file.

### `frontend/src/api.ts`

```typescript
import {
    AuthSession,
    User,
    Event,
    Booking,
    EventFilters,
    CreateEventInput,
    UpdateEventInput
} from "./types";

import {
    rupeesToPaise,
    dateRangeBoundary
} from "./utils";

export const SESSION_KEY = "eventhub-session";

class ApiError extends Error {
    constructor(
        public readonly status: number,
        message: string
    ) {
        super(message);
        this.name = "ApiError";
    }
}

async function apiRequest<T>(
    path: string,
    options: RequestInit = {},
    token?: string
): Promise<T> {
    const headers = new Headers(options.headers);

    if (options.body !== undefined) {
        headers.set("Content-Type", "application/json");
    }

    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(`/api${path}`, {
        ...options,
        headers
    });

    if (!response.ok) {
        const body = await response.json().catch(() => null);

        if (response.status === 401 && token) {
            sessionStorage.removeItem(SESSION_KEY);

            window.dispatchEvent(
                new EventTargetEvent("auth-expired")
            );
        }

        throw new ApiError(
            response.status,
            typeof body?.error === "string"
                ? body.error
                : `Request failed (${response.status})`
        );
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return response.json() as Promise<T>;
}

const EventTargetEvent = globalThis.Event;

export const api = {
    register(input: {
        name: string;
        email: string;
        password: string;
    }) {
        return apiRequest<User>("/auth/register", {
            method: "POST",
            body: JSON.stringify(input)
        });
    },

    login(input: {
        email: string;
        password: string;
    }) {
        return apiRequest<AuthSession>("/auth/login", {
            method: "POST",
            body: JSON.stringify(input)
        });
    },

    listEvents(token: string) {
        return apiRequest<Event[]>("/events", {}, token);
    },

    getEvent(token: string, id: string) {
        return apiRequest<Event>(
            `/events/${encodeURIComponent(id)}`,
            {},
            token
        );
    },

    searchEvents(token: string, filters: EventFilters) {
        const query = new URLSearchParams();

        for (const field of ["name", "venue", "category"] as const) {
            const value = filters[field].trim();

            if (value) {
                query.set(field, value);
            }
        }

        if (filters.dateFrom) {
            query.set(
                "dateFrom",
                dateRangeBoundary(filters.dateFrom, false)
            );
        }

        if (filters.dateTo) {
            query.set(
                "dateTo",
                dateRangeBoundary(filters.dateTo, true)
            );
        }

        if (filters.minPrice.trim()) {
            query.set(
                "minPrice",
                String(rupeesToPaise(filters.minPrice))
            );
        }

        if (filters.maxPrice.trim()) {
            query.set(
                "maxPrice",
                String(rupeesToPaise(filters.maxPrice))
            );
        }

        return apiRequest<Event[]>(
            `/events/search?${query.toString()}`,
            {},
            token
        );
    },

    createEvent(token: string, input: CreateEventInput) {
        return apiRequest<Event>("/events", {
            method: "POST",
            body: JSON.stringify(input)
        }, token);
    },

    updateEvent(
        token: string,
        id: string,
        input: UpdateEventInput
    ) {
        return apiRequest<Event>(
            `/events/${encodeURIComponent(id)}`,
            {
                method: "PUT",
                body: JSON.stringify(input)
            },
            token
        );
    },

    deleteEvent(token: string, id: string) {
        return apiRequest<void>(
            `/events/${encodeURIComponent(id)}`,
            { method: "DELETE" },
            token
        );
    },

    addSeats(token: string, id: string, seats: number) {
        return apiRequest<Event>(
            `/events/${encodeURIComponent(id)}/add-seats`,
            {
                method: "POST",
                body: JSON.stringify({ seats })
            },
            token
        );
    },

    book(token: string, eventId: string, ticketCount: number) {
        return apiRequest<Booking>("/bookings", {
            method: "POST",
            body: JSON.stringify({
                eventId,
                ticketCount
            })
        }, token);
    },

    listBookings(token: string) {
        return apiRequest<Booking[]>("/bookings", {}, token);
    },

    cancelBooking(token: string, bookingId: string) {
        return apiRequest<Booking>(
            `/bookings/${encodeURIComponent(bookingId)}/cancel`,
            { method: "POST" },
            token
        );
    }
};
```

The client sends only the event ID and ticket quantity during booking. The backend calculates the actual price and determines the booking owner using the JWT.

---

## 13. Authentication context

### `frontend/src/context/AuthContext.tsx`

```tsx
import {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode
} from "react";

import { AuthSession } from "../types";
import { api, SESSION_KEY } from "../api";

interface AuthContextValue {
    session: AuthSession | null;

    login: (
        email: string,
        password: string
    ) => Promise<void>;

    logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(
    null
);

function readSession(): AuthSession | null {
    try {
        const raw = sessionStorage.getItem(SESSION_KEY);

        if (!raw) {
            return null;
        }

        const session = JSON.parse(raw) as AuthSession;

        if (
            typeof session.token !== "string" ||
            !session.user ||
            typeof session.user.id !== "string" ||
            !["USER", "ADMIN"].includes(session.user.role)
        ) {
            sessionStorage.removeItem(SESSION_KEY);
            return null;
        }

        return session;
    } catch {
        sessionStorage.removeItem(SESSION_KEY);
        return null;
    }
}

export function AuthProvider({
    children
}: {
    children: ReactNode;
}) {
    const [session, setSession] = useState<AuthSession | null>(
        readSession
    );

    function logout() {
        sessionStorage.removeItem(SESSION_KEY);
        setSession(null);
    }

    async function login(email: string, password: string) {
        const result = await api.login({ email, password });

        sessionStorage.setItem(
            SESSION_KEY,
            JSON.stringify(result)
        );

        setSession(result);
    }

    useEffect(() => {
        window.addEventListener("auth-expired", logout);

        return () => {
            window.removeEventListener("auth-expired", logout);
        };
    }, []);

    return (
        <AuthContext.Provider value={{ session, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("AuthProvider is missing");
    }

    return context;
}
```

### `frontend/src/components/ProtectedRoute.tsx`

```tsx
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({
    adminOnly = false
}: {
    adminOnly?: boolean;
}) {
    const { session } = useAuth();

    if (!session) {
        return <Navigate to="/login" replace />;
    }

    if (adminOnly && session.user.role !== "ADMIN") {
        return (
            <div className="panel mx-auto max-w-lg text-center">
                <h1 className="text-xl font-bold">
                    Access denied
                </h1>

                <p className="mt-2 text-slate-600">
                    This page requires administrator access.
                </p>
            </div>
        );
    }

    return <Outlet />;
}
```

The frontend guard improves navigation and user experience. It is not a security boundary. The Express authentication middleware and admin guard enforce actual permissions.

---

## 14. Global styling and navigation

### `frontend/src/index.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
    body {
        @apply m-0 bg-slate-50 text-slate-900 antialiased;
    }

    label {
        @apply block text-sm font-medium text-slate-700;
    }

    button:disabled {
        @apply cursor-not-allowed opacity-50;
    }

    button:focus-visible,
    a:focus-visible {
        @apply outline-none ring-2 ring-blue-500 ring-offset-2;
    }
}

@layer components {
    .field {
        @apply mt-1 w-full rounded-lg border border-slate-300
        bg-white px-3 py-2 text-sm outline-none
        focus:border-blue-500 focus:ring-2 focus:ring-blue-100;
    }

    .btn {
        @apply inline-flex items-center justify-center
        rounded-lg bg-blue-600 px-4 py-2 text-sm
        font-semibold text-white transition
        enabled:hover:bg-blue-700;
    }

    .btn-secondary {
        @apply inline-flex items-center justify-center
        rounded-lg border border-slate-300 bg-white
        px-4 py-2 text-sm font-semibold
        text-slate-700 enabled:hover:bg-slate-100;
    }

    .btn-danger {
        @apply inline-flex items-center justify-center
        rounded-lg bg-red-600 px-4 py-2 text-sm
        font-semibold text-white enabled:hover:bg-red-700;
    }

    .panel {
        @apply rounded-xl border border-slate-200
        bg-white p-5 shadow-sm;
    }

    .error {
        @apply rounded-lg border border-red-200
        bg-red-50 p-3 text-sm text-red-700;
    }

    .success {
        @apply rounded-lg border border-emerald-200
        bg-emerald-50 p-3 text-sm text-emerald-700;
    }
}
```

### `frontend/src/components/Navbar.tsx`

```tsx
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
    const { session, logout } = useAuth();

    function navClass({ isActive }: { isActive: boolean }) {
        return isActive
            ? "rounded-md bg-slate-700 px-3 py-2 text-white"
            : "rounded-md px-3 py-2 text-slate-200 hover:bg-slate-700";
    }

    return (
        <header className="bg-slate-900 text-white">
            <div className="mx-auto flex max-w-7xl flex-wrap
                items-center justify-between gap-4 px-5 py-4">

                <Link to="/" className="text-xl font-bold">
                    EventHub
                </Link>

                <nav className="flex flex-wrap items-center
                    gap-2 text-sm">

                    {session ? (
                        <>
                            <NavLink to="/events" className={navClass}>
                                Events
                            </NavLink>

                            <NavLink to="/bookings" className={navClass}>
                                My Bookings
                            </NavLink>

                            {session.user.role === "ADMIN" && (
                                <NavLink to="/admin" className={navClass}>
                                    Admin
                                </NavLink>
                            )}

                            <span className="px-2 text-slate-300">
                                {session.user.name}
                            </span>

                            <button
                                onClick={logout}
                                className="rounded-lg border
                                    border-slate-500 px-3 py-2
                                    hover:bg-slate-700"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/login" className={navClass}>
                                Login
                            </NavLink>

                            <NavLink to="/register" className={navClass}>
                                Register
                            </NavLink>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}
```

---



---

## assistant

## 15. Login and registration pages

### `frontend/src/pages/LoginPage.tsx`

```tsx
import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../utils";

export default function LoginPage() {
    const { session, login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    if (session) {
        return <Navigate to="/events" replace />;
    }

    async function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await login(email, password);
            navigate("/events", { replace: true });
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="panel mx-auto mt-12 max-w-md">
            <h1 className="text-2xl font-bold">Welcome back</h1>

            <p className="mt-2 text-slate-500">
                Sign in to discover events and manage bookings.
            </p>

            <form onSubmit={submit} className="mt-6 space-y-4">
                {error && (
                    <div role="alert" className="error">
                        {error}
                    </div>
                )}

                <label>
                    Email
                    <input
                        className="field"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                    />
                </label>

                <label>
                    Password
                    <input
                        className="field"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />
                </label>

                <button
                    className="btn w-full"
                    disabled={loading}
                >
                    {loading ? "Signing in..." : "Login"}
                </button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-600">
                New to EventHub?{" "}
                <Link
                    to="/register"
                    className="font-medium text-blue-600"
                >
                    Create an account
                </Link>
            </p>
        </section>
    );
}
```

### `frontend/src/pages/RegisterPage.tsx`

```tsx
import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../utils";

export default function RegisterPage() {
    const navigate = useNavigate();
    const { session } = useAuth();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    if (session) {
        return <Navigate to="/events" replace />;
    }

    async function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setLoading(true);

        try {
            await api.register({ name, email, password });
            navigate("/login", { replace: true });
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="panel mx-auto mt-12 max-w-md">
            <h1 className="text-2xl font-bold">
                Create an account
            </h1>

            <p className="mt-2 text-slate-500">
                Register to start booking events.
            </p>

            <form onSubmit={submit} className="mt-6 space-y-4">
                {error && (
                    <div role="alert" className="error">
                        {error}
                    </div>
                )}

                <label>
                    Full name
                    <input
                        className="field"
                        value={name}
                        autoComplete="name"
                        maxLength={100}
                        onChange={e => setName(e.target.value)}
                        required
                    />
                </label>

                <label>
                    Email
                    <input
                        className="field"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                    />
                </label>

                <label>
                    Password
                    <input
                        className="field"
                        type="password"
                        autoComplete="new-password"
                        minLength={8}
                        maxLength={128}
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />
                </label>

                <label>
                    Confirm password
                    <input
                        className="field"
                        type="password"
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={e => {
                            setConfirmPassword(e.target.value);
                        }}
                        required
                    />
                </label>

                <button className="btn w-full" disabled={loading}>
                    {loading ? "Registering..." : "Register"}
                </button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-600">
                Already registered?{" "}
                <Link
                    to="/login"
                    className="font-medium text-blue-600"
                >
                    Login
                </Link>
            </p>
        </section>
    );
}
```

## 16. Event search filters

### `frontend/src/components/SearchFilters.tsx`

```tsx
import { FormEvent } from "react";
import { EventFilters } from "../types";

interface Props {
    filters: EventFilters;
    onChange: (filters: EventFilters) => void;
    onSearch: () => void;
    onReset: () => void;
    loading: boolean;
}

export default function SearchFilters({
    filters,
    onChange,
    onSearch,
    onReset,
    loading
}: Props) {
    function update(key: keyof EventFilters, value: string) {
        onChange({
            ...filters,
            [key]: value
        });
    }

    function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        onSearch();
    }

    return (
        <form onSubmit={submit} className="panel space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <label>
                    Event name
                    <input
                        className="field"
                        placeholder="Search events"
                        value={filters.name}
                        onChange={e => update("name", e.target.value)}
                    />
                </label>

                <label>
                    Venue
                    <input
                        className="field"
                        placeholder="City or location"
                        value={filters.venue}
                        onChange={e => update("venue", e.target.value)}
                    />
                </label>

                <label>
                    Category
                    <input
                        className="field"
                        placeholder="Music, Technology"
                        value={filters.category}
                        onChange={e => update("category", e.target.value)}
                    />
                </label>

                <label>
                    From date
                    <input
                        className="field"
                        type="date"
                        value={filters.dateFrom}
                        max={filters.dateTo || undefined}
                        onChange={e => update("dateFrom", e.target.value)}
                    />
                </label>

                <label>
                    To date
                    <input
                        className="field"
                        type="date"
                        value={filters.dateTo}
                        min={filters.dateFrom || undefined}
                        onChange={e => update("dateTo", e.target.value)}
                    />
                </label>

                <div className="grid grid-cols-2 gap-3">
                    <label>
                        Min price (₹)
                        <input
                            className="field"
                            type="number"
                            min="0"
                            step="0.01"
                            value={filters.minPrice}
                            onChange={e => {
                                update("minPrice", e.target.value);
                            }}
                        />
                    </label>

                    <label>
                        Max price (₹)
                        <input
                            className="field"
                            type="number"
                            min="0"
                            step="0.01"
                            value={filters.maxPrice}
                            onChange={e => {
                                update("maxPrice", e.target.value);
                            }}
                        />
                    </label>
                </div>
            </div>

            <div className="flex flex-wrap gap-3">
                <button className="btn" disabled={loading}>
                    {loading ? "Searching..." : "Search events"}
                </button>

                <button
                    className="btn-secondary"
                    type="button"
                    onClick={onReset}
                    disabled={loading}
                >
                    Reset filters
                </button>
            </div>
        </form>
    );
}
```

## 17. Event card

### `frontend/src/components/EventCard.tsx`

```tsx
import { Event } from "../types";
import { formatDate, formatPrice, isPast } from "../utils";

interface Props {
    event: Event;
    onBook: (event: Event) => void;
}

export default function EventCard({ event, onBook }: Props) {
    const past = isPast(event.startsAt);
    const soldOut = event.availableSeats === 0;

    return (
        <article className="panel flex flex-col">
            <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-blue-50 px-3
                    py-1 text-xs font-medium text-blue-700">
                    {event.category}
                </span>

                <span className="text-xs text-slate-500">
                    {event.code}
                </span>
            </div>

            <h2 className="mt-4 break-words text-xl font-bold">
                {event.name}
            </h2>

            <div className="mt-3 space-y-2 text-sm text-slate-600">
                <p>Venue: {event.venue}</p>
                <p>Date: {formatDate(event.startsAt)}</p>

                <p className={
                    soldOut ? "text-red-600" : "text-emerald-700"
                }>
                    {event.availableSeats} seats available
                </p>
            </div>

            <div className="mt-auto pt-5">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <p className="text-xl font-bold">
                            {formatPrice(event.price)}
                        </p>

                        <p className="text-xs text-slate-500">
                            Per ticket
                        </p>
                    </div>

                    <button
                        className="btn"
                        onClick={() => onBook(event)}
                        disabled={past || soldOut}
                    >
                        {past
                            ? "Event started"
                            : soldOut
                                ? "Sold out"
                                : "Book tickets"}
                    </button>
                </div>
            </div>
        </article>
    );
}
```

---

## 18. Booking dialog

The dialog will validate the quantity, show the estimated total and submit the booking request.

{@body const [demoCount,setDemoCount] = DIL.useState("2")}
{@body const demoQty=Number(demoCount)}
{@body const demoValid=Number.isSafeInteger(demoQty)&&demoQty>=1&&demoQty<=10}
<box border radius="xl" padding={4} gap={3}>
  <row align="center">
    <title size="lg">Book tickets</title>
    <spacer/>
    <icon name="ticket" color="secondary" size="lg"/>
  </row>
  **Tech Conference**
  <caption>Delhi · 10 seats available</caption>
  <divider/>
  <row>
    <text color="secondary">Price per ticket</text>
    <spacer/>
    **₹500**
  </row>
  <label>Number of tickets</label>
  <row align="center">
    <button color="secondary" variant="outline" uniform={true} disabled={demoQty<=1} onClick={()=>setDemoCount(String(Math.max(1,demoQty-1)))}><icon name="minus"/></button>
    <box flex={1}><input value={demoCount} inputType="number" onChange={setDemoCount}/></box>
    <button color="secondary" variant="outline" uniform={true} disabled={demoQty>=10} onClick={()=>setDemoCount(String(Math.min(10,demoQty+1)))}><icon name="plus"/></button>
  </row>
  {#if !demoValid}
    <text color="danger" size="sm">Enter a whole number between 1 and 10.</text>
  {/if}
  <divider/>
  <row align="center">
    **Estimated total**
    <spacer/>
    <title size="xl">{demoValid?"₹"+(demoQty*500).toLocaleString("en-IN"):"—"}</title>
  </row>
  <caption>Interactive UI illustration only. No real booking is submitted here.</caption>
</box>

### `frontend/src/components/BookingDialog.tsx`

```tsx
import { FormEvent, useEffect, useRef, useState } from "react";

import { Event, Booking } from "../types";
import { api } from "../api";
import {
    calculateTotal,
    errorMessage,
    formatPrice,
    isPast,
    isValidQuantity
} from "../utils";

interface Props {
    event: Event;
    token: string;
    onClose: () => void;
    onSuccess: (booking: Booking) => void;
}

export default function BookingDialog({
    event,
    token,
    onClose,
    onSuccess
}: Props) {
    const dialog = useRef<HTMLDialogElement>(null);

    const [quantity, setQuantity] = useState("1");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const count = Number(quantity);

    let total: number | null = null;

    const validQuantity = isValidQuantity(
        count,
        event.availableSeats
    );

    if (validQuantity) {
        try {
            total = calculateTotal(event.price, count);
        } catch {
            total = null;
        }
    }

    const canBook = validQuantity
        && total !== null
        && !isPast(event.startsAt);

    useEffect(() => {
        const element = dialog.current;

        element?.showModal();

        return () => {
            if (element?.open) {
                element.close();
            }
        };
    }, []);

    async function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!canBook || loading) {
            return;
        }

        setError("");
        setLoading(true);

        try {
            const booking = await api.book(
                token,
                event.id,
                count
            );

            onSuccess(booking);
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setLoading(false);
        }
    }

    return (
        <dialog
            ref={dialog}
            aria-labelledby="booking-title"
            className="m-auto w-[calc(100%-2rem)] max-w-md
                rounded-xl p-0 shadow-xl backdrop:bg-black/50"
            onCancel={e => {
                e.preventDefault();

                if (!loading) {
                    onClose();
                }
            }}
        >
            <form onSubmit={submit} className="space-y-5 p-6">
                <div className="flex items-center justify-between">
                    <h2 id="booking-title" className="text-xl font-bold">
                        Book tickets
                    </h2>

                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Close booking dialog"
                    >
                        Close
                    </button>
                </div>

                <div>
                    <p className="font-semibold">{event.name}</p>

                    <p className="text-sm text-slate-500">
                        {event.venue} · {event.availableSeats} seats available
                    </p>
                </div>

                {error && (
                    <div role="alert" className="error">
                        {error}
                    </div>
                )}

                <p className="text-sm">
                    Price per ticket: {formatPrice(event.price)}
                </p>

                <label>
                    Number of tickets
                    <input
                        className="field"
                        type="number"
                        min="1"
                        max={event.availableSeats}
                        step="1"
                        value={quantity}
                        onChange={e => setQuantity(e.target.value)}
                        disabled={loading}
                        required
                    />
                </label>

                {!validQuantity && (
                    <p className="text-sm text-red-600">
                        Enter a positive whole number within availability.
                    </p>
                )}

                {validQuantity && total === null && (
                    <p className="text-sm text-red-600">
                        The ticket total exceeds the supported limit.
                    </p>
                )}

                {isPast(event.startsAt) && (
                    <p className="text-sm text-red-600">
                        This event has already started.
                    </p>
                )}

                <div className="flex justify-between border-t pt-4">
                    <span className="font-medium">Estimated total</span>

                    <span className="text-xl font-bold">
                        {total === null ? "—" : formatPrice(total)}
                    </span>
                </div>

                <p className="text-xs text-slate-500">
                    Final price and availability are verified by the server.
                </p>

                <button
                    className="btn w-full"
                    disabled={!canBook || loading}
                >
                    {loading ? "Booking..." : "Confirm booking"}
                </button>
            </form>
        </dialog>
    );
}
```

The frontend total is an estimate until the backend confirms the booking. The success message will use the actual stored booking price.

---



---

## assistant

## 19. Events list page

### `frontend/src/pages/EventsPage.tsx`

```tsx
import { useEffect, useRef, useState } from "react";

import { api } from "../api";
import { Event, Booking, EventFilters } from "../types";
import { useAuth } from "../context/AuthContext";

import SearchFilters from "../components/SearchFilters";
import EventCard from "../components/EventCard";
import BookingDialog from "../components/BookingDialog";

import {
    emptyFilters,
    errorMessage,
    formatPrice
} from "../utils";

export default function EventsPage() {
    const { session } = useAuth();
    const token = session?.token ?? "";

    const [events, setEvents] = useState<Event[]>([]);
    const [filters, setFilters] = useState<EventFilters>({
        ...emptyFilters
    });

    const appliedFilters = useRef<EventFilters | null>(null);
    const requestId = useRef(0);

    const [selected, setSelected] = useState<Event | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function load(search: EventFilters | null) {
        const id = ++requestId.current;

        setLoading(true);
        setError("");

        try {
            const result = search
                ? await api.searchEvents(token, search)
                : await api.listEvents(token);

            if (id === requestId.current) {
                setEvents(result);
                appliedFilters.current = search;
            }
        } catch (err) {
            if (id === requestId.current) {
                setError(errorMessage(err));
            }
        } finally {
            if (id === requestId.current) {
                setLoading(false);
            }
        }
    }

    useEffect(() => {
        void load(null);

        return () => {
            requestId.current++;
        };
    }, [token]);

    function search() {
        setSuccess("");
        void load({ ...filters });
    }

    function reset() {
        setFilters({ ...emptyFilters });
        setSuccess("");
        void load(null);
    }

    function bookingSucceeded(booking: Booking) {
        setSelected(null);

        setSuccess(
            `Booking confirmed: ${booking.ticketCount} ticket(s), ` +
            `${formatPrice(booking.totalPrice)} total.`
        );

        void load(appliedFilters.current);
    }

    return (
        <section className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">
                    Discover events
                </h1>

                <p className="mt-2 text-slate-600">
                    Find upcoming events and reserve your tickets.
                </p>
            </div>

            <SearchFilters
                filters={filters}
                onChange={setFilters}
                onSearch={search}
                onReset={reset}
                loading={loading}
            />

            {error && (
                <div className="error" role="alert">
                    {error}
                </div>
            )}

            {success && (
                <div className="success" role="status">
                    {success}
                </div>
            )}

            {loading ? (
                <p role="status" className="py-12 text-center text-slate-500">
                    Loading events...
                </p>
            ) : events.length === 0 ? (
                <div className="panel py-12 text-center">
                    <h2 className="font-semibold">No events found</h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Try changing your search filters.
                    </p>
                </div>
            ) : (
                <>
                    <p className="text-sm text-slate-500">
                        {events.length} event(s) found
                    </p>

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {events.map(event => (
                            <EventCard
                                key={event.id}
                                event={event}
                                onBook={setSelected}
                            />
                        ))}
                    </div>
                </>
            )}

            {selected && (
                <BookingDialog
                    key={selected.id}
                    event={selected}
                    token={token}
                    onClose={() => setSelected(null)}
                    onSuccess={bookingSucceeded}
                />
            )}
        </section>
    );
}
```

## 20. My bookings page

This page retrieves the authenticated user's booking history. It also loads event details so users can see event names, venues and whether cancellation is still permitted.

### `frontend/src/pages/MyBookingsPage.tsx`

```tsx
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { api } from "../api";
import { Booking, Event } from "../types";
import { useAuth } from "../context/AuthContext";

import {
    errorMessage,
    formatDate,
    formatPrice,
    isPast
} from "../utils";

export default function MyBookingsPage() {
    const { session } = useAuth();
    const token = session?.token ?? "";

    const [bookings, setBookings] = useState<Booking[]>([]);
    const [events, setEvents] = useState<Record<string, Event>>({});
    const [loading, setLoading] = useState(true);
    const [cancelling, setCancelling] = useState<string | null>(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const requestId = useRef(0);

    async function load() {
        const id = ++requestId.current;

        setLoading(true);
        setError("");

        try {
            const [bookingList, eventList] = await Promise.all([
                api.listBookings(token),
                api.listEvents(token)
            ]);

            if (id !== requestId.current) {
                return;
            }

            const lookup: Record<string, Event> = {};

            for (const event of eventList) {
                lookup[event.id] = event;
            }

            setBookings(bookingList);
            setEvents(lookup);
        } catch (err) {
            if (id === requestId.current) {
                setError(errorMessage(err));
            }
        } finally {
            if (id === requestId.current) {
                setLoading(false);
            }
        }
    }

    useEffect(() => {
        void load();

        return () => {
            requestId.current++;
        };
    }, [token]);

    async function cancel(booking: Booking) {
        if (cancelling) {
            return;
        }

        const confirmed = window.confirm(
            "Cancel this booking? Your tickets will be released."
        );

        if (!confirmed) {
            return;
        }

        setCancelling(booking.id);
        setError("");
        setSuccess("");

        try {
            const updated = await api.cancelBooking(
                token,
                booking.id
            );

            setBookings(current =>
                current.map(item =>
                    item.id === updated.id ? updated : item
                )
            );

            setSuccess("Booking cancelled successfully.");
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setCancelling(null);
        }
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-bold">
                        My bookings
                    </h1>

                    <p className="mt-2 text-slate-600">
                        View your reservations and booking history.
                    </p>
                </div>

                <button
                    className="btn-secondary"
                    onClick={() => void load()}
                    disabled={loading || cancelling !== null}
                >
                    Refresh
                </button>
            </div>

            {error && (
                <div role="alert" className="error">{error}</div>
            )}

            {success && (
                <div role="status" className="success">{success}</div>
            )}

            {loading ? (
                <p role="status" className="py-12 text-center text-slate-500">
                    Loading bookings...
                </p>
            ) : bookings.length === 0 ? (
                <div className="panel py-12 text-center">
                    <h2 className="text-lg font-semibold">
                        No bookings yet
                    </h2>

                    <Link to="/events" className="btn mt-4">
                        Discover events
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {bookings.map(booking => {
                        const event = events[booking.eventId];

                        const canCancel =
                            booking.status === "CONFIRMED"
                            && !!event
                            && !isPast(event.startsAt);

                        return (
                            <article key={booking.id} className="panel">
                                <div className="flex flex-wrap
                                    items-start justify-between gap-3">

                                    <div>
                                        <h2 className="text-xl font-bold">
                                            {event?.name ?? "Event unavailable"}
                                        </h2>

                                        <p className="mt-1 text-sm text-slate-500">
                                            {event?.venue ?? "Venue unavailable"}
                                        </p>
                                    </div>

                                    <span className={
                                        "rounded-full px-3 py-1 text-xs font-semibold " +
                                        (booking.status === "CONFIRMED"
                                            ? "bg-emerald-50 text-emerald-700"
                                            : "bg-slate-100 text-slate-600")
                                    }>
                                        {booking.status}
                                    </span>
                                </div>

                                <dl className="mt-5 grid grid-cols-2
                                    gap-4 text-sm md:grid-cols-4">

                                    <div>
                                        <dt className="text-slate-500">Tickets</dt>
                                        <dd className="font-medium">
                                            {booking.ticketCount}
                                        </dd>
                                    </div>

                                    <div>
                                        <dt className="text-slate-500">Total price</dt>
                                        <dd className="font-medium">
                                            {formatPrice(booking.totalPrice)}
                                        </dd>
                                    </div>

                                    <div>
                                        <dt className="text-slate-500">Booked on</dt>
                                        <dd>{formatDate(booking.bookedAt)}</dd>
                                    </div>

                                    <div>
                                        <dt className="text-slate-500">Event starts</dt>
                                        <dd>
                                            {event
                                                ? formatDate(event.startsAt)
                                                : "Unavailable"}
                                        </dd>
                                    </div>
                                </dl>

                                <div className="mt-5 flex flex-wrap
                                    items-center justify-between gap-3 border-t pt-4">

                                    <p className="break-all text-xs text-slate-500">
                                        Booking ID: {booking.id}
                                    </p>

                                    {booking.status === "CANCELLED" ? (
                                        <span className="text-sm text-slate-500">
                                            Cancelled
                                        </span>
                                    ) : (
                                        <button
                                            className="btn-danger"
                                            disabled={!canCancel || cancelling !== null}
                                            onClick={() => void cancel(booking)}
                                        >
                                            {cancelling === booking.id
                                                ? "Cancelling..."
                                                : !canCancel
                                                    ? "Cancellation unavailable"
                                                    : "Cancel booking"}
                                        </button>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
```

Notice that `booking.totalPrice` is used instead of calculating the total again using the current event price. This preserves the booking-time price required by the brief.

---



---

## assistant

## 21. Admin page — Create events and add seats

The admin page includes event creation, seat additions and event management. I have included editing and deletion as well, since those operations are already part of the backend brief.

### `frontend/src/pages/AdminPage.tsx`

```tsx
import { FormEvent, useEffect, useRef, useState } from "react";

import { api } from "../api";
import { Event } from "../types";
import { useAuth } from "../context/AuthContext";

import {
    errorMessage,
    formatDate,
    formatPrice,
    rupeesToPaise
} from "../utils";

const initialForm = {
    code: "",
    name: "",
    venue: "",
    category: "",
    startsAt: "",
    price: "",
    availableSeats: ""
};

function localDateTime(value: string): string {
    const date = new Date(value);

    const local = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
    );

    return local.toISOString().slice(0, 19);
}

export default function AdminPage() {
    const { session } = useAuth();
    const token = session?.token ?? "";

    const [events, setEvents] = useState<Event[]>([]);
    const [form, setForm] = useState({ ...initialForm });
    const [editingId, setEditingId] = useState<string | null>(null);

    const [selectedId, setSelectedId] = useState("");
    const [seats, setSeats] = useState("");

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const requestId = useRef(0);

    async function load() {
        const id = ++requestId.current;

        setLoading(true);

        try {
            const result = await api.listEvents(token);

            if (id === requestId.current) {
                setEvents(result);
            }
        } catch (err) {
            if (id === requestId.current) {
                setError(errorMessage(err));
            }
        } finally {
            if (id === requestId.current) {
                setLoading(false);
            }
        }
    }

    useEffect(() => {
        void load();

        return () => {
            requestId.current++;
        };
    }, [token]);

    function updateField(
        key: keyof typeof initialForm,
        value: string
    ) {
        setForm(current => ({
            ...current,
            [key]: value
        }));
    }

    function resetForm() {
        setForm({ ...initialForm });
        setEditingId(null);
    }

    function startEdit(event: Event) {
        setEditingId(event.id);

        setForm({
            code: event.code,
            name: event.name,
            venue: event.venue,
            category: event.category,
            startsAt: localDateTime(event.startsAt),
            price: (event.price / 100).toFixed(2),
            availableSeats: String(event.availableSeats)
        });

        setError("");
        setSuccess("");
    }

    async function saveEvent(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (busy) {
            return;
        }

        setError("");
        setSuccess("");
        setBusy(true);

        try {
            const data = {
                code: form.code.trim(),
                name: form.name.trim(),
                venue: form.venue.trim(),
                category: form.category.trim(),
                startsAt: new Date(form.startsAt).toISOString(),
                price: rupeesToPaise(form.price)
            };

            if (editingId) {
                const updated = await api.updateEvent(
                    token,
                    editingId,
                    data
                );

                setSuccess(`Updated ${updated.name}.`);
            } else {
                const availableSeats = Number(form.availableSeats);

                if (
                    !form.availableSeats.trim() ||
                    !Number.isSafeInteger(availableSeats) ||
                    availableSeats < 0
                ) {
                    throw new Error(
                        "Initial seats must be a non-negative whole number"
                    );
                }

                const created = await api.createEvent(token, {
                    ...data,
                    availableSeats
                });

                setSuccess(`Created ${created.name}.`);
            }

            resetForm();
            await load();
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    async function addSeats(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (busy) {
            return;
        }

        setError("");
        setSuccess("");

        const count = Number(seats);

        if (
            !selectedId ||
            !Number.isSafeInteger(count) ||
            count < 1
        ) {
            setError("Select an event and enter a positive whole number");
            return;
        }

        setBusy(true);

        try {
            const updated = await api.addSeats(
                token,
                selectedId,
                count
            );

            setSuccess(
                `${updated.name} now has ` +
                `${updated.availableSeats} available seats.`
            );

            setSeats("");
            await load();
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    async function deleteEvent(event: Event) {
        if (busy) {
            return;
        }

        if (!window.confirm(`Delete ${event.name}?`)) {
            return;
        }

        setError("");
        setSuccess("");
        setBusy(true);

        try {
            await api.deleteEvent(token, event.id);

            if (editingId === event.id) {
                resetForm();
            }

            if (selectedId === event.id) {
                setSelectedId("");
            }

            setSuccess(`${event.name} deleted.`);
            await load();
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    return (
        <section className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">
                    Admin dashboard
                </h1>

                <p className="mt-2 text-slate-600">
                    Manage events and ticket availability.
                </p>
            </div>

            {error && (
                <div role="alert" className="error">{error}</div>
            )}

            {success && (
                <div role="status" className="success">{success}</div>
            )}

            <div className="grid items-start gap-6 lg:grid-cols-2">
                <form onSubmit={saveEvent} className="panel space-y-4">
                    <h2 className="text-xl font-semibold">
                        {editingId ? "Edit event" : "Create event"}
                    </h2>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <label>
                            Event code
                            <input
                                className="field"
                                value={form.code}
                                onChange={e => {
                                    updateField("code", e.target.value);
                                }}
                                required
                            />
                        </label>

                        <label>
                            Event name
                            <input
                                className="field"
                                value={form.name}
                                onChange={e => {
                                    updateField("name", e.target.value);
                                }}
                                required
                            />
                        </label>

                        <label>
                            Venue
                            <input
                                className="field"
                                value={form.venue}
                                onChange={e => {
                                    updateField("venue", e.target.value);
                                }}
                                required
                            />
                        </label>

                        <label>
                            Category
                            <input
                                className="field"
                                value={form.category}
                                onChange={e => {
                                    updateField("category", e.target.value);
                                }}
                                required
                            />
                        </label>

                        <label className="sm:col-span-2">
                            Event start (local time)
                            <input
                                className="field"
                                type="datetime-local"
                                step="1"
                                value={form.startsAt}
                                onChange={e => {
                                    updateField("startsAt", e.target.value);
                                }}
                                required
                            />
                        </label>

                        <label>
                            Ticket price (₹)
                            <input
                                className="field"
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.price}
                                onChange={e => {
                                    updateField("price", e.target.value);
                                }}
                                required
                            />
                        </label>

                        {!editingId && (
                            <label>
                                Initial seats
                                <input
                                    className="field"
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={form.availableSeats}
                                    onChange={e => {
                                        updateField(
                                            "availableSeats",
                                            e.target.value
                                        );
                                    }}
                                    required
                                />
                            </label>
                        )}
                    </div>

                    <div className="flex gap-3">
                        <button className="btn" disabled={busy}>
                            {busy
                                ? "Saving..."
                                : editingId
                                    ? "Save changes"
                                    : "Create event"}
                        </button>

                        {editingId && (
                            <button
                                className="btn-secondary"
                                type="button"
                                disabled={busy}
                                onClick={resetForm}
                            >
                                Cancel edit
                            </button>
                        )}
                    </div>
                </form>

                <form onSubmit={addSeats} className="panel space-y-4">
                    <h2 className="text-xl font-semibold">
                        Add seats
                    </h2>

                    <label>
                        Select event
                        <select
                            className="field"
                            value={selectedId}
                            onChange={e => setSelectedId(e.target.value)}
                            required
                        >
                            <option value="">Choose an event</option>

                            {events.map(event => (
                                <option key={event.id} value={event.id}>
                                    {event.name} — {event.availableSeats} seats
                                </option>
                            ))}
                        </select>
                    </label>

                    <label>
                        Additional seats
                        <input
                            className="field"
                            type="number"
                            min="1"
                            step="1"
                            value={seats}
                            onChange={e => setSeats(e.target.value)}
                            required
                        />
                    </label>

                    <button
                        className="btn"
                        disabled={busy || !selectedId}
                    >
                        {busy ? "Processing..." : "Add seats"}
                    </button>
                </form>
            </div>

            <div className="panel">
                <h2 className="mb-4 text-xl font-semibold">
                    Manage events
                </h2>

                {loading ? (
                    <p role="status" className="text-slate-500">
                        Loading events...
                    </p>
                ) : events.length === 0 ? (
                    <p className="text-slate-500">
                        No events have been created.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-600">
                                <tr>
                                    <th className="p-3">Code</th>
                                    <th className="p-3">Event</th>
                                    <th className="p-3">Starts</th>
                                    <th className="p-3">Price</th>
                                    <th className="p-3">Seats</th>
                                    <th className="p-3">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {events.map(event => (
                                    <tr
                                        key={event.id}
                                        className="border-t border-slate-100"
                                    >
                                        <td className="p-3">{event.code}</td>

                                        <td className="p-3 font-medium">
                                            {event.name}
                                        </td>

                                        <td className="p-3 whitespace-nowrap">
                                            {formatDate(event.startsAt)}
                                        </td>

                                        <td className="p-3 whitespace-nowrap">
                                            {formatPrice(event.price)}
                                        </td>

                                        <td className="p-3">
                                            {event.availableSeats}
                                        </td>

                                        <td className="p-3">
                                            <div className="flex gap-2">
                                                <button
                                                    className="btn-secondary"
                                                    disabled={busy}
                                                    onClick={() => startEdit(event)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="btn-danger"
                                                    disabled={busy}
                                                    onClick={() => {
                                                        void deleteEvent(event);
                                                    }}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
}
```

The edit form intentionally excludes direct seat modification. Inventory can only be increased through the dedicated add-seats operation.

---

## 22. Application routing

### `frontend/src/App.tsx`

```tsx
import {
    Navigate,
    Route,
    Routes,
    Link
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import EventsPage from "./pages/EventsPage";
import MyBookingsPage from "./pages/MyBookingsPage";
import AdminPage from "./pages/AdminPage";

export default function App() {
    const { session } = useAuth();

    return (
        <div className="min-h-screen">
            <Navbar />

            <main className="mx-auto max-w-7xl px-5 py-8">
                <Routes>
                    <Route
                        path="/"
                        element={
                            <Navigate
                                to={session ? "/events" : "/login"}
                                replace
                            />
                        }
                    />

                    <Route path="/login" element={<LoginPage />} />

                    <Route
                        path="/register"
                        element={<RegisterPage />}
                    />

                    <Route element={<ProtectedRoute />}>
                        <Route
                            path="/events"
                            element={<EventsPage />}
                        />

                        <Route
                            path="/bookings"
                            element={<MyBookingsPage />}
                        />
                    </Route>

                    <Route
                        element={<ProtectedRoute adminOnly />}
                    >
                        <Route
                            path="/admin"
                            element={<AdminPage />}
                        />
                    </Route>

                    <Route
                        path="*"
                        element={
                            <div className="panel text-center">
                                <h1 className="text-2xl font-bold">
                                    Page not found
                                </h1>

                                <Link to="/" className="btn mt-4">
                                    Return home
                                </Link>
                            </div>
                        }
                    />
                </Routes>
            </main>
        </div>
    );
}
```

### `frontend/src/main.tsx`

```tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import { AuthProvider } from "./context/AuthContext";

import "./index.css";

ReactDOM.createRoot(
    document.getElementById("root")!
).render(
    <React.StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <App />
            </AuthProvider>
        </BrowserRouter>
    </React.StrictMode>
);
```

---

## 23. Start the full-stack application

Open two terminals.

**Terminal 1 — Backend**

```bash
cd backend
npm install
npm test
npm run build
npm run dev
```

**Terminal 2 — Frontend**

```bash
cd frontend
npm install
npm test
npm run build
npm run dev
```

| Application | URL |
|---|---|
| React frontend | [http://localhost:5173](http://localhost:5173) |
| Express backend | [http://localhost:3000](http://localhost:3000) |
| Health check | [http://localhost:3000/health](http://localhost:3000/health) |

Both servers must be running for the frontend to work.

Commit the frontend only after completing the local checks.

```bash
git add frontend

git commit \
-m "feat: implement React frontend for event booking and administration" \
-m "Co-authored-by: ChatGPT <noreply@openai.com>"
```

---



---

## assistant

# 24. Project README

Create the following file at the root of the project.

### `README.md`

<WritingBlock id="82741" variant="document"># Event Ticket Booking System

A full-stack event ticket booking application that allows users to discover events, reserve tickets, view their booking history and cancel reservations. Administrators can create, update and delete events and manage ticket availability.

The application follows a test-first development approach, with business rules enforced in the backend and database rather than relying solely on frontend validation.

## Features

### User

- Register and log in using JWT authentication.
- Browse available events.
- Search by event name, venue, category, date range and price range.
- Book tickets based on seat availability.
- View personal booking history.
- Cancel confirmed bookings before an event starts.

### Administrator

- Create events with unique event codes.
- Update existing event information.
- Delete events without booking history.
- Add seats to existing events.
- View event information and current ticket availability.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript |
| Styling | Tailwind CSS |
| Build tool | Vite |
| Backend | Node.js, TypeScript, Express |
| Database | SQLite, better-sqlite3 |
| Authentication | JWT |
| Password hashing | Node.js scrypt |
| Testing | Vitest, Supertest |
| Version control | Git |

## Project Structure

```text
event-ticket-booking/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── repositories/
│   │   ├── services/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── scripts/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── api.ts
│   │   ├── types.ts
│   │   └── utils.ts
│   ├── tests/
│   └── package.json
├── .githooks/
│   └── commit-msg
└── README.md
```

## Local Setup

### Prerequisites

- Node.js 22 or later
- npm
- Git

SQLite is included through the backend's database dependency. A separate database server is not required.

### Backend Setup

From the project root:

```bash
cd backend
npm install
cp .env.example .env
```

Generate a random JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Configure `.env` with the following environment variables:

- `PORT`: 3000
- `DATABASE_PATH`: ./database.sqlite
- `JWT_SECRET`: The randomly generated secret

The SQLite database and its tables are initialized automatically when the application starts.

Run the backend tests and build:

```bash
npm test
npm run build
```

Start the development server:

```bash
npm run dev
```

The backend runs at http://localhost:3000.

The `/health` endpoint can be used to verify that the server is running.

### Create an Administrator

Public registration always creates regular user accounts. Administrator accounts must be provisioned locally.

From the backend directory, using macOS Zsh:

```bash
read -s "ADMIN_PASSWORD?Enter admin password: "
echo
export ADMIN_PASSWORD
npm run admin:create
unset ADMIN_PASSWORD
```

Enter the administrator's name and email when prompted.

The administrator can then log in through the same login page as regular users.

### Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
npm install
npm test
npm run build
npm run dev
```

Open http://localhost:5173 in your browser.

Vite forwards requests beginning with `/api` to the backend running on port 3000.

### Using the Application

1. Register a regular user account.
2. Log in with the locally created administrator account.
3. Create an event with a future start date and available seats.
4. Log out and log in as the regular user.
5. Search for the event and book tickets.
6. Open My Bookings to view or cancel the reservation.
7. Log in as the administrator to manage events or add seats.

## API Reference

| Method | Endpoint | Access |
|---|---|---|
| GET | `/health` | Public |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/events` | Authenticated |
| GET | `/api/events/search` | Authenticated |
| GET | `/api/events/:id` | Authenticated |
| POST | `/api/events` | Admin |
| PUT | `/api/events/:id` | Admin |
| DELETE | `/api/events/:id` | Admin |
| POST | `/api/events/:id/add-seats` | Admin |
| POST | `/api/bookings` | Authenticated |
| GET | `/api/bookings` | Authenticated |
| POST | `/api/bookings/:id/cancel` | Booking owner |

Protected endpoints require an Authorization header containing a Bearer JWT.

### Event Search

The search endpoint supports the following optional query parameters:

- `name`
- `venue`
- `category`
- `dateFrom`
- `dateTo`
- `minPrice`
- `maxPrice`

Multiple filters can be combined. Date and price ranges are inclusive.

### Booking Request

```json
{
  "eventId": "event-id",
  "ticketCount": 3
}
```

The server determines the booking owner from the JWT and calculates the total price using the current event price.

### Add Seats Request

```json
{
  "seats": 20
}
```

Only administrators can add seats.

### Monetary Values

API price values are expressed in integer paise. For example, a ticket costing ₹500 is represented as `50000`.

The frontend converts these amounts into rupees for display.

## Business Rules

- Event codes must be unique during both creation and update.
- Ticket quantities must be positive whole numbers.
- Users cannot book more tickets than are available.
- Events that have already started cannot be booked.
- Invalid booking requests must not change seat availability.
- Each booking stores the user, event, quantity, total price, booking datetime and status.
- Only the booking owner can cancel a reservation.
- Cancellation is allowed only before the event starts.
- A booking cannot be cancelled twice.
- Successful cancellation restores the reserved tickets to available seats.
- Only administrators can create, update or delete events and add seats.
- Users can access only their own booking history.

## Design Decisions

### Layered Backend Architecture

The backend is divided into routes, services and repositories.

Routes handle HTTP requests and responses. Services enforce business rules. Repositories handle database operations using parameterized SQL queries.

Separating these responsibilities makes the application easier to understand, test and maintain.

### SQLite

SQLite was selected because it is lightweight and does not require a separate database server. It supports transactions, foreign keys and uniqueness constraints, which are important for ticket inventory management.

### Transactional Booking and Cancellation

Booking creation deducts seats and inserts a booking record within the same database transaction.

Cancellation changes the booking status and restores seats within a single transaction.

Immediate transactions serialize competing SQLite writers. Conditional database updates provide additional protection against overselling and repeated cancellation.

If an operation fails, the transaction rolls back rather than leaving the database in an inconsistent state.

### Price Snapshots

Each booking stores its total price at booking time. Updating an event's price does not change the cost recorded for previous bookings.

Integer monetary values are used to avoid common floating-point rounding problems.

### Authentication and Authorization

Passwords are hashed using scrypt with a unique random salt.

JWT authentication verifies token signatures, expiration and account information. Role-based authorization restricts administrative operations.

The frontend uses session storage to retain authentication during the browser-tab session. Frontend route guards are used for navigation, while the backend is responsible for enforcing permissions.

### Event Deletion

Events with booking history cannot be deleted. This prevents orphaned bookings and preserves historical records.

### Event Updates and Seat Management

Event updates use the PUT endpoint required by the project brief. The implementation supports updating selected event fields.

Available seats are excluded from general event updates. Seat additions are handled through a dedicated administrator-only endpoint.

### Date Handling

The backend stores timestamps as ISO 8601 UTC strings. The frontend displays dates in the user's local timezone and converts local date search boundaries into UTC before sending requests.

## Testing

The backend test suite covers:

- Event creation, retrieval, update and deletion.
- Duplicate event codes.
- Search filters and invalid search ranges.
- Administrator-only operations.
- Registration, password hashing and login.
- JWT authentication and role validation.
- Ticket quantity and availability validation.
- Booking-time price preservation.
- Booking cancellation, ownership and time restrictions.
- User-specific booking history.
- Database constraints and transaction rollback.
- Overlapping booking and cancellation HTTP requests.

Run backend tests:

```bash
cd backend
npm test
```

Run backend coverage:

```bash
npm run test:coverage
```

The frontend unit tests cover ticket quantity validation, price conversions, total calculations and date range boundaries.

Run frontend tests:

```bash
cd frontend
npm test
```

Manual frontend acceptance checks include registration, login, searching, booking, cancellation, administrator access and event management.

## Git Commit Convention

Every commit must include the following exact AI co-author trailer:

```text
Co-authored-by: ChatGPT <noreply@openai.com>
```

Enable the repository's commit message hook from the project root:

```bash
chmod +x .githooks/commit-msg
git config core.hooksPath .githooks
```

Example commit:

```bash
git commit \
-m "feat: implement ticket booking validation" \
-m "Co-authored-by: ChatGPT <noreply@openai.com>"
```

The hook checks for the required trailer before accepting a local commit.

## My AI Usage

I used ChatGPT as an AI-assisted development tool while working on this project.

ChatGPT was used to help break down the requirements, create the test plan, generate initial test cases, structure the backend architecture and draft implementation code for the backend and frontend.

It also assisted with SQLite transaction design, JWT authentication, input validation, error handling, API alignment and documentation.

AI-generated code and suggestions form a substantial part of the initial implementation. They require review and local testing before submission. In particular, the booking and cancellation transactions, authentication rules and API compatibility must be verified against the project requirements.

ChatGPT's contributions are acknowledged using the required co-author trailer in Git commits.

## Known Limitations

- Authentication uses short-lived access tokens without a refresh-token mechanism.
- Session storage is accessible to frontend JavaScript.
- Production authentication rate limiting is not implemented.
- Database schema initialization is used instead of versioned migrations.
- Automated browser end-to-end tests are not included.
- The application reserves tickets but does not integrate an online payment gateway.
- The Vite proxy is intended for local development. Production deployment requires appropriate API routing and HTTPS configuration.
- Multi-process concurrency testing requires additional verification.

## Verification

The backend and frontend source code and test cases have been prepared. Local test execution, TypeScript compilation and manual acceptance testing must be completed before submission.</WritingBlock>

---

# 25. Final project checklist

{@body const tasks=["Create all backend files from Prompts 1 and 2","Apply corrected API routes from Prompt 4","Update existing integration test endpoints","Enable the Git commit-message hook","Create all frontend files from Prompt 3","Add the root README.md","Install backend and frontend dependencies","Run backend tests and TypeScript build","Run frontend tests and production build","Create an administrator account","Test registration and login manually","Test event creation and search","Test booking and seat deduction","Test cancellation and seat restoration","Verify every Git commit contains the AI co-author trailer"]}
{@body const [done,setDone]=DIL.useState(tasks.map(()=>false))}
<card gap={3}>
  <row align="center">
    <title>Submission checklist</title>
    <spacer/>
    <caption>{done.filter(Boolean).length} of {tasks.length} complete</caption>
  </row>
  <box height="7px" background="surface-tertiary" radius="full" clip={true}>
    <box height="7px" radius="full" background="#16a34a" width={`${done.filter(Boolean).length/tasks.length*100}%`}/>
  </box>
  {#each tasks as task,i}
    <checkbox key={i} checked={done[i]} onChange={checked=>setDone(old=>old.map((v,j)=>j===i?checked:v))} lineThrough={done[i]}>{task}</checkbox>
  {/each}
  <button block={true} variant="outline" color="secondary" onClick={()=>setDone(tasks.map(()=>false))}>Reset checklist</button>
</card>

## 26. Verify Git co-author compliance

Run this command from the project root to identify existing commits missing the required trailer.

```bash
git rev-list --all | while read -r commit; do
    if ! git show -s --format=%B "$commit" \
        | git interpret-trailers --parse \
        | grep -Fxq 'Co-authored-by: ChatGPT <noreply@openai.com>'
    then
        git show -s --format='%h %s' "$commit"
    fi
done
```

If this prints any commits, those commits do not contain the required trailer. If it prints nothing, the commits inspected contain it.

## Final completion status

| Requirement | Status |
|---|---|
| Prompt 1 — Event backend | <text color="success">Code provided</text> |
| Prompt 2 — Complete backend | <text color="success">Code provided</text> |
| Prompt 3 — React frontend | <text color="success">Code provided</text> |
| Prompt 3 — README | <text color="success">Provided</text> |
| Prompt 4 — API alignment | <text color="success">Implemented in supplied code</text> |
| AI co-author commit hook | <text color="success">Provided</text> |
| Automated test execution | <text color="warning">Not executed</text> |
| Backend and frontend builds | <text color="warning">Not verified</text> |
| Actual Git repository changes | <text color="warning">Not performed</text> |

**Prompts 3 and 4 are complete at the source-code level.** All frontend files, the corrected event router, replacement event API tests, commit hook and README have been supplied.

The two existing booking and security test files require the exact substitutions specified in Section 4 rather than complete replacements. The dependency versions have not been checked against current releases, and the application has not been compiled or executed. The project should not be described as fully tested or ready for submission until those checks pass.

---

## user

Completed? Is it completed?

---

## assistant

**Yes, all four prompts are completed at the source-code level.**

| Component | Status |
|---|---|
| Prompt 1 — Event backend | <text color="success">Complete</text> |
| Prompt 2 — Authentication, booking and cancellation | <text color="success">Complete</text> |
| Database schema | <text color="success">Complete</text> |
| Backend test cases | <text color="success">Written</text> |
| Prompt 3 — React + Tailwind frontend | <text color="success">Complete</text> |
| README and My AI Usage section | <text color="success">Complete</text> |
| Prompt 4 — Corrected API endpoints | <text color="success">Complete</text> |
| AI co-author Git hook | <text color="success">Provided</text> |
| Actual test execution | <text color="warning">Pending</text> |
| Build verification | <text color="warning">Pending</text> |
| Git commits | <text color="warning">Pending</text> |

### What remains before submission?
- Assemble the provided files into the project directory.
- Apply the two specified integration test file changes.
- Install dependencies and run tests.
- Compile and manually test the application.
- Commit and push the project with the required AI co-author trailer.

**Code generation is complete. The project is not yet verified or submission-ready because the code has not been executed.**

---

## user

Give me the link to share this chat.

---

## assistant

To generate a shareable link for this entire chat on your Android app:

1. Tap the **three dots (⋮)** in the top-right corner.
2. Select **Share**.
3. Tap **Create link** or **Share link**.
4. Copy the generated link.

The link will include the conversation up to the point you share it, including all four prompts and their responses.

I cannot directly generate the share link from within this conversation.

---

If you want, I can:

- Implement React events list and booking
- Write README with setup and AI usage
- Create frontend API client using updated routes