
import type { Request, Response } from "express";

import bookingService from "./booking.service";
import AppError from "../../utils/AppError";


const createBooking = async (req: Request, res: Response) => {

    const result = await bookingService.createBooking(
        req.body,
        req.user!.id,
        req.user!.role
    );

    res.status(201).json({
        success: true,
        message: "Booking created successfully",
        data: result
    });
};


const getMyBookings = async (req: Request, res: Response) => {

    const result = await bookingService.getMyBookings(
        req.user!.id
    );

    res.status(200).json({
        success: true,
        message: "Bookings retrieved successfully",
        data: result
    });
};


const cancelBooking = async (req: Request, res: Response) => {

    const id = req.params.id;

    if (typeof id !== "string") {
        throw new AppError(400, "Invalid booking ID");
    }

    const result = await bookingService.cancelBooking(
        id,
        req.user!.id
    );

    res.status(200).json({
        success: true,
        message: "Booking cancelled successfully",
        data: result
    });
};


const bookingController = {
    createBooking,
    getMyBookings,
    cancelBooking
};

export default bookingController;
