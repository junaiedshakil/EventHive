
import { pool } from "../../config/db";
import AppError from "../../utils/AppError";
import {
    isValidId,
    requirePositiveInteger,
    requireObjectBody
} from "../../utils/validation";

type UserRole = "attendee" | "organizer";

const createBooking = async (
    payload: unknown,
    userId: number,
    userRole: UserRole
) => {
    const body = requireObjectBody(payload);

    const eventId = requirePositiveInteger(
        body.event_id,
        "event_id"
    );

    const ticketsBooked = requirePositiveInteger(
        body.tickets_booked,
        "tickets_booked"
    );

    const client = await pool.connect();

    try {
        await client.query("BEGIN");
        const eventResult = await client.query(
            `SELECT *
            FROM events
            WHERE id = $1
            FOR UPDATE`,
            [eventId]
        );

        if (eventResult.rows.length === 0) {
            throw new AppError(404, "Event not found");
        }

        const event = eventResult.rows[0];

        if (
            userRole === "organizer" &&
            Number(event.organizer_id) === userId
        ) {
            throw new AppError(
                403,
                "You cannot book your own event"
            );
        }

        if (new Date(event.date).getTime() <= Date.now()) {
            throw new AppError(
                400,
                "Cannot book an event that has already passed"
            );
        }

        if (Number(event.available_seats) < ticketsBooked) {
            throw new AppError(400, "Not enough available seats");
        }

        const totalPrice =
            Number(event.price) * ticketsBooked;
        await client.query(
            `UPDATE events
            SET available_seats = available_seats - $1
            WHERE id = $2`,
            [ticketsBooked, eventId]
        );
        const bookingResult = await client.query(
            `INSERT INTO bookings (
                event_id,
                attendee_id,
                tickets_booked,
                total_price,
                status
            )
            VALUES ($1, $2, $3, $4, 'confirmed')
            RETURNING *`,
            [
                eventId,
                userId,
                ticketsBooked,
                totalPrice
            ]
        );

        await client.query("COMMIT");

        return bookingResult.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

const getMyBookings = async (userId: number) => {
    const result = await pool.query(
        `SELECT
            b.id,
            b.event_id,
            b.attendee_id,
            b.tickets_booked,
            b.total_price,
            b.status,
            b.created_at,
            b.updated_at,

            json_build_object(
                'id', e.id,
                'title', e.title,
                'description', e.description,
                'category', e.category,
                'date', e.date,
                'location', e.location,
                'price', e.price
            ) AS event

        FROM bookings b
        JOIN events e ON b.event_id = e.id
        WHERE b.attendee_id = $1
        ORDER BY b.created_at DESC`,
        [userId]
    );

    return result.rows;
};

const cancelBooking = async (
    id: string,
    userId: number
) => {
    if (!isValidId(id)) {
        throw new AppError(400, "Invalid booking ID");
    }

    const client = await pool.connect();

    try {
        await client.query("BEGIN");
        const initialBooking = await client.query(
            `SELECT id, event_id
            FROM bookings
            WHERE id = $1`,
            [Number(id)]
        );

        if (initialBooking.rows.length === 0) {
            throw new AppError(404, "Booking not found");
        }

        const eventId = initialBooking.rows[0].event_id;
        const eventResult = await client.query(
            `SELECT *
            FROM events
            WHERE id = $1
            FOR UPDATE`,
            [eventId]
        );

        if (eventResult.rows.length === 0) {
            throw new AppError(404, "Event not found");
        }
        const bookingResult = await client.query(
            `SELECT *
            FROM bookings
            WHERE id = $1
            FOR UPDATE`,
            [Number(id)]
        );

        if (bookingResult.rows.length === 0) {
            throw new AppError(404, "Booking not found");
        }

        const booking = bookingResult.rows[0];
        const event = eventResult.rows[0];

        if (Number(booking.attendee_id) !== userId) {
            throw new AppError(
                403,
                "You cannot cancel another user's booking"
            );
        }

        if (booking.status === "cancelled") {
            throw new AppError(
                409,
                "Booking has already been cancelled"
            );
        }

        if (new Date(event.date).getTime() <= Date.now()) {
            throw new AppError(
                400,
                "Cannot cancel a booking after the event has passed"
            );
        }

        // Mark booking as cancelled.
        await client.query(
            `UPDATE bookings
            SET status = 'cancelled'
            WHERE id = $1`,
            [Number(id)]
        );

        // Restore available seats.
        await client.query(
            `UPDATE events
            SET available_seats = available_seats + $1
            WHERE id = $2`,
            [
                booking.tickets_booked,
                booking.event_id
            ]
        );

        const updatedBooking = await client.query(
            `SELECT *
            FROM bookings
            WHERE id = $1`,
            [Number(id)]
        );

        await client.query("COMMIT");

        return updatedBooking.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

const bookingService = {
    createBooking,
    getMyBookings,
    cancelBooking
};

export default bookingService;
