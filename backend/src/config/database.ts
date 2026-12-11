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
