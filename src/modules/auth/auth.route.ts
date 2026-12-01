
import { Router } from "express";
import authController from "./auth.controller";
import asyncHandler from "../../utils/asyncHandler";

const router = Router();

router.post("/signup", asyncHandler(authController.signup));
router.post("/login", asyncHandler(authController.login));

export default router;
