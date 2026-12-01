
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import config from "../config/env";
import AppError from "../utils/AppError";

export interface AuthUser {
    id: number;
    role: "attendee" | "organizer";
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
        }
    }
}

export const authMiddleware = (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    try {
        const authorization = req.headers.authorization;

        if (!authorization) {
            throw new AppError(401, "Authentication token is required");
        }

        const token = authorization.startsWith("Bearer ")
            ? authorization.slice(7).trim()
            : authorization.trim();

        if (!token) {
            throw new AppError(401, "Authentication token is required");
        }

        const decoded = jwt.verify(token, config.jwtSecret);

        if (
            typeof decoded === "string" ||
            !Number.isInteger(decoded.id) ||
            !["attendee", "organizer"].includes(decoded.role as string)
        ) {
            throw new AppError(401, "Invalid authentication token");
        }

        req.user = {
            id: decoded.id as number,
            role: decoded.role as "attendee" | "organizer"
        };

        next();
    } catch (error) {
        if (error instanceof AppError) {
            next(error);
            return;
        }

        next(new AppError(401, "Invalid or expired authentication token"));
    }
};

export const organizerOnly = (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    if (!req.user) {
        next(new AppError(401, "Authentication required"));
        return;
    }

    if (req.user.role !== "organizer") {
        next(new AppError(403, "Only organizers can perform this action"));
        return;
    }

    next();
};
