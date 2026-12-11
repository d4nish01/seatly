import Database from "better-sqlite3";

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
