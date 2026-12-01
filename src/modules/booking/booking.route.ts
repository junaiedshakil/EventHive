
import { Router } from "express";
import bookingController from "./booking.controller";
import asyncHandler from "../../utils/asyncHandler";
import { authMiddleware } from "../../middleware/auth.middleware";

const router = Router();
router.use(authMiddleware);

router.post(
    "/",
    asyncHandler(bookingController.createBooking)
);

router.get(
    "/",
    asyncHandler(bookingController.getMyBookings)
);

router.patch(
    "/:id/cancel",
    asyncHandler(bookingController.cancelBooking)
);

export default router;
