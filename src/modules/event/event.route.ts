
import { Router } from "express";
import eventController from "./event.controller";
import asyncHandler from "../../utils/asyncHandler";
import {
    authMiddleware,
    organizerOnly
} from "../../middleware/auth.middleware";

const router = Router();

router.get("/", asyncHandler(eventController.getAllEvents));
router.get("/:id", asyncHandler(eventController.getSingleEvent));

router.post(
    "/",
    authMiddleware,
    organizerOnly,
    asyncHandler(eventController.createEvent)
);

router.patch(
    "/:id",
    authMiddleware,
    organizerOnly,
    asyncHandler(eventController.updateEvent)
);

router.delete(
    "/:id",
    authMiddleware,
    organizerOnly,
    asyncHandler(eventController.deleteEvent)
);

export default router;
