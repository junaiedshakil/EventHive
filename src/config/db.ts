
import { Pool } from "pg";
import config from "./env";

export const pool = new Pool({
    connectionString: config.databaseUrl,
    ssl: config.databaseUrl.includes("localhost")
        ? false
        : { rejectUnauthorized: false }
});

pool.on("error", (error) => {
    console.error("Unexpected PostgreSQL pool error:", error);
});

export const initDB = async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role VARCHAR(20) NOT NULL DEFAULT 'attendee'
                    CHECK (role IN ('attendee', 'organizer')),

                created_at TIMESTAMPTZ DEFAULT NOW(),
                updated_at TIMESTAMPTZ DEFAULT NOW()
            )
        `);

        
        await pool.query(`
            CREATE TABLE IF NOT EXISTS events (
                id SERIAL PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT NOT NULL,
                category VARCHAR(100) NOT NULL,
                date TIMESTAMPTZ NOT NULL,
                location VARCHAR(255) NOT NULL,

                total_seats INT NOT NULL
                    CHECK (total_seats > 0),

                available_seats INT NOT NULL
                    CHECK (
                        available_seats >= 0
                        AND available_seats <= total_seats
                    ),

                price NUMERIC(12, 2) NOT NULL
                    CHECK (price >= 0),

                organizer_id INT NOT NULL
                    REFERENCES users(id) ON DELETE RESTRICT,

                created_at TIMESTAMPTZ DEFAULT NOW(),
                updated_at TIMESTAMPTZ DEFAULT NOW()
            )
        `);

        await pool.query(`
            CREATE TABLE IF NOT EXISTS bookings (
                id SERIAL PRIMARY KEY,

                event_id INT NOT NULL
                    REFERENCES events(id) ON DELETE CASCADE,

                attendee_id INT NOT NULL
                    REFERENCES users(id) ON DELETE RESTRICT,

                tickets_booked INT NOT NULL
                    CHECK (tickets_booked > 0),

                total_price NUMERIC(12, 2) NOT NULL
                    CHECK (total_price >= 0),

                status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
                    CHECK (status IN ('confirmed', 'cancelled')),

                created_at TIMESTAMPTZ DEFAULT NOW(),
                updated_at TIMESTAMPTZ DEFAULT NOW()
            )
        `);

        await pool.query(`
            CREATE INDEX IF NOT EXISTS idx_events_organizer
            ON events(organizer_id)
        `);

        await pool.query(`
            CREATE INDEX IF NOT EXISTS idx_events_created_at
            ON events(created_at DESC)
        `);

        await pool.query(`
            CREATE INDEX IF NOT EXISTS idx_bookings_attendee
            ON bookings(attendee_id)
        `);

        await pool.query(`
            CREATE INDEX IF NOT EXISTS idx_bookings_event
            ON bookings(event_id)
        `);

        await pool.query(`
            CREATE INDEX IF NOT EXISTS idx_bookings_status
            ON bookings(status)
        `);

        await pool.query(`
            CREATE OR REPLACE FUNCTION update_updated_at()
            RETURNS TRIGGER AS $$
            BEGIN
                NEW.updated_at = NOW();
                RETURN NEW;
            END;
            $$ LANGUAGE plpgsql
        `);

        await pool.query(`
            DROP TRIGGER IF EXISTS users_updated_at ON users;

            CREATE TRIGGER users_updated_at
            BEFORE UPDATE ON users
            FOR EACH ROW
            EXECUTE FUNCTION update_updated_at()
        `);

        await pool.query(`
            DROP TRIGGER IF EXISTS events_updated_at ON events;

            CREATE TRIGGER events_updated_at
            BEFORE UPDATE ON events
            FOR EACH ROW
            EXECUTE FUNCTION update_updated_at()
        `);

        await pool.query(`
            DROP TRIGGER IF EXISTS bookings_updated_at ON bookings;

            CREATE TRIGGER bookings_updated_at
            BEFORE UPDATE ON bookings
            FOR EACH ROW
            EXECUTE FUNCTION update_updated_at()
        `);
        console.log("Database connected successfully!");
        console.log("All EventHive tables initialized successfully!");
    } catch (error) {
        console.error("Database initialization failed:", error);
        throw error;
    }
};
