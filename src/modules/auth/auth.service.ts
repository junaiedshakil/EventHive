
import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";

import { pool } from "../../config/db";
import config from "../../config/env";
import AppError from "../../utils/AppError";

import {
    requireText,
    requireObjectBody
} from "../../utils/validation";

type UserRole = "attendee" | "organizer";

interface SignupPayload {
    name?: unknown;
    email?: unknown;
    password?: unknown;
    role?: unknown;
}

interface LoginPayload {
    email?: unknown;
    password?: unknown;
}

const signup = async (payload: unknown) => {

    const body = requireObjectBody(payload) as SignupPayload;

    const name = requireText(body.name, "name", 100);

    const email = requireText(
        body.email,
        "email",
        255
    ).toLowerCase();

const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

if (!emailRegex.test(email)) {
    throw new AppError(
        400,
        "Please provide a valid email address"
    );
}

    if (
        typeof body.password !== "string" ||
        Buffer.byteLength(body.password, "utf8") < 8 ||
        Buffer.byteLength(body.password, "utf8") > 72
    ) {
        throw new AppError(
            400,
            "Password must contain between 8 and 72 bytes"
        );
    }

    let role: UserRole = "attendee";

if (body.role !== undefined) {
    if (body.role !== "attendee" && body.role !== "organizer") {
        throw new AppError(
            400,
            "Role must be attendee or organizer"
        );
    }

    role = body.role;
}

    const existingUser = await pool.query(
        `SELECT id FROM users WHERE email = $1`,
        [email]
    );

    if (existingUser.rows.length > 0) {
        throw new AppError(
            409,
            "Email already exists"
        );
    }

    const hashedPassword = await bcrypt.hash(
        body.password,
        10
    );

    const result = await pool.query(
        `INSERT INTO users (name, email, password, role)
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, email, role, created_at`,
        [name, email, hashedPassword, role]
    );

    return result.rows[0];
};

const login = async (payload: unknown) => {

    const body = requireObjectBody(payload) as LoginPayload;

    if (
        typeof body.email !== "string" ||
        typeof body.password !== "string" ||
        body.email.trim() === "" ||
        body.password === ""
    ) {
        throw new AppError(
            400,
            "Email and password are required"
        );
    }

    const email = body.email.trim().toLowerCase();

    // Find user
    const result = await pool.query(
        `SELECT id, name, email, password, role
        FROM users
        WHERE email = $1`,
        [email]
    );

    const user = result.rows[0];

    if (!user) {
        throw new AppError(
            401,
            "Invalid email or password"
        );
    }

    const passwordMatched = await bcrypt.compare(
        body.password,
        user.password
    );

    if (!passwordMatched) {
        throw new AppError(
            401,
            "Invalid email or password"
        );
    }

    const options: SignOptions = {
        expiresIn: "1d"
    };
    const token = jwt.sign(
        {
            id: user.id,
            role: user.role
        },
        config.jwtSecret,
        options
    );

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    };
};


const authService = {
    signup,
    login
};

export default authService;
