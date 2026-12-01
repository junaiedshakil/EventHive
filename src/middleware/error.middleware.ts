
import type { Request, Response, NextFunction } from "express";
import AppError from "../utils/AppError";

const errorMiddleware = (
    error: Error & { code?: string },
    _req: Request,
    res: Response,
    _next: NextFunction
) => {
    if (error instanceof AppError) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message
        });
        return;
    }

    if (error.code === "23505") {
        res.status(409).json({
            success: false,
            message: "A record with this value already exists"
        });
        return;
    }

    if (error.code === "23503") {
        res.status(400).json({
            success: false,
            message: "Related record does not exist or cannot be deleted"
        });
        return;
    }

    console.error(error);

    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
};

export default errorMiddleware;
