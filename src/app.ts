
import express from "express";

import authRouter from "./modules/auth/auth.route";
import eventRouter from "./modules/event/event.route";
import bookingRouter from "./modules/booking/booking.route";

import errorMiddleware from "./middleware/error.middleware";
import AppError from "./utils/AppError";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "EventHive API is running successfully!"
    });
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);


app.use((req, res, next) => {
    next(new AppError(404, "API route not found"));
});

app.use(errorMiddleware);

export default app;
