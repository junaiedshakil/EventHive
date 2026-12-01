
import { pool } from "../../config/db";
import AppError from "../../utils/AppError";
import {
    isValidId,
    requireText,
    requirePositiveInteger,
    requireNonNegativeNumber,
    requireValidDate,
    requireObjectBody
} from "../../utils/validation";

const createEvent = async (
    payload: unknown,
    organizerId: number
) => {
    const body = requireObjectBody(payload);

    const title = requireText(body.title, "title");
    const description = requireText(body.description, "description", 5000);
    const category = requireText(body.category, "category", 100);
    const date = requireValidDate(body.date);
    const location = requireText(body.location, "location");

    const totalSeats = requirePositiveInteger(
        body.total_seats,
        "total_seats"
    );

    const price = requireNonNegativeNumber(body.price, "price");

    if (date.getTime() <= Date.now()) {
        throw new AppError(400, "Event date must be in the future");
    }

    const result = await pool.query(
        `INSERT INTO events (
            title,
            description,
            category,
            date,
            location,
            total_seats,
            available_seats,
            price,
            organizer_id
        )
        VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
        RETURNING *`,
        [
            title,
            description,
            category,
            date,
            location,
            totalSeats,
            price,
            organizerId
        ]
    );

    return result.rows[0];
};

const getAllEvents = async (search?: string) => {
    if (search?.trim()) {
        const searchTerm = `%${search.trim()}%`;

        const result = await pool.query(
            `SELECT
                e.*,
                json_build_object(
                    'id', u.id,
                    'name', u.name,
                    'email', u.email
                ) AS organizer
            FROM events e
            JOIN users u ON e.organizer_id = u.id
            WHERE e.title ILIKE $1
                OR e.description ILIKE $1
            ORDER BY e.created_at DESC`,
            [searchTerm]
        );

        return result.rows;
    }

    const result = await pool.query(
        `SELECT
            e.*,
            json_build_object(
                'id', u.id,
                'name', u.name,
                'email', u.email
            ) AS organizer
        FROM events e
        JOIN users u ON e.organizer_id = u.id
        ORDER BY e.created_at DESC`
    );

    return result.rows;
};

const getSingleEvent = async (id: string) => {
    if (!isValidId(id)) {
        throw new AppError(400, "Invalid event ID");
    }

    const result = await pool.query(
        `SELECT
            e.*,
            json_build_object(
                'id', u.id,
                'name', u.name,
                'email', u.email
            ) AS organizer
        FROM events e
        JOIN users u ON e.organizer_id = u.id
        WHERE e.id = $1`,
        [Number(id)]
    );

    if (result.rows.length === 0) {
        throw new AppError(404, "Event not found");
    }

    return result.rows[0];
};

const updateEvent = async (
    id: string,
    payload: unknown,
    organizerId: number
) => {
    if (!isValidId(id)) {
        throw new AppError(400, "Invalid event ID");
    }

    const body = requireObjectBody(payload);

const allowedFields = new Set([
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price"
]);

const suppliedFields = Object.keys(body);

if (suppliedFields.length === 0) {
    throw new AppError(400, "Provide at least one field to update");
}

const invalidFields = suppliedFields.filter(
    (field) => !allowedFields.has(field)
);

    if (invalidFields.length > 0) {
        throw new AppError(
            400,
            `Invalid update fields: ${invalidFields.join(", ")}`
        );
    }

    const client = await pool.connect();

    try {
        await client.query("BEGIN");
        const eventResult = await client.query(
            `SELECT * FROM events
            WHERE id = $1
            FOR UPDATE`,
            [Number(id)]
        );

        if (eventResult.rows.length === 0) {
            throw new AppError(404, "Event not found");
        }

        const event = eventResult.rows[0];

        if (Number(event.organizer_id) !== organizerId) {
            throw new AppError(
                403,
                "You cannot update another organizer's event"
            );
        }

        const updates: string[] = [];
        const values: unknown[] = [];

        for (const field of suppliedFields) {
            let value = body[field];

            switch (field) {
                case "title":
                    value = requireText(value, "title");
                    break;

                case "description":
                    value = requireText(value, "description", 5000);
                    break;

                case "category":
                    value = requireText(value, "category", 100);
                    break;

                case "location":
                    value = requireText(value, "location");
                    break;

                case "date": {
                    const date = requireValidDate(value);

                    if (date.getTime() <= Date.now()) {
                        throw new AppError(
                            400,
                            "Event date must be in the future"
                        );
                    }

                    value = date;
                    break;
                }

                case "total_seats":
                    value = requirePositiveInteger(
                        value,
                        "total_seats"
                    );
                    break;

                case "price":
                    value = requireNonNegativeNumber(value, "price");
                    break;
            }

            values.push(value);
            updates.push(`${field} = $${values.length}`);
        }

        if (body.total_seats !== undefined) {
            const soldResult = await client.query(
                `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
                FROM bookings
                WHERE event_id = $1
                AND status = 'confirmed'`,
                [Number(id)]
            );

            const sold = Number(soldResult.rows[0].sold);

            const newTotalSeats = requirePositiveInteger(
                body.total_seats,
                "total_seats"
            );

            if (newTotalSeats < sold) {
                throw new AppError(
                    400,
                    `Total seats cannot be less than confirmed tickets (${sold})`
                );
            }

            values.push(newTotalSeats - sold);
            updates.push(`available_seats = $${values.length}`);
        }

        values.push(Number(id));

        const updatedResult = await client.query(
            `UPDATE events
            SET ${updates.join(", ")}
            WHERE id = $${values.length}
             RETURNING *`,
            values
        );

        await client.query("COMMIT");

        return updatedResult.rows[0];
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

const deleteEvent = async (
    id: string,
    organizerId: number
) => {
    if (!isValidId(id)) {
        throw new AppError(400, "Invalid event ID");
    }

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const eventResult = await client.query(
            `SELECT * FROM events
            WHERE id = $1
            FOR UPDATE`,
            [Number(id)]
        );

        if (eventResult.rows.length === 0) {
            throw new AppError(404, "Event not found");
        }

        const event = eventResult.rows[0];

        if (Number(event.organizer_id) !== organizerId) {
            throw new AppError(
                403,
                "You cannot delete another organizer's event"
            );
        }

        const bookingResult = await client.query(
            `SELECT id
            FROM bookings
            WHERE event_id = $1
            AND status = 'confirmed'
            LIMIT 1`,
            [Number(id)]
        );

        if (bookingResult.rows.length > 0) {
            throw new AppError(
                400,
                "Cannot delete an event with confirmed bookings"
            );
        }

        await client.query(
            "DELETE FROM events WHERE id = $1",
            [Number(id)]
        );

        await client.query("COMMIT");

        return null;
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

const eventService = {
    createEvent,
    getAllEvents,
    getSingleEvent,
    updateEvent,
    deleteEvent
};

export default eventService;
