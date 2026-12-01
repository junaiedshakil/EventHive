import dotenv from "dotenv";
import path from "node:path";

dotenv.config({
    path: path.join(process.cwd(), ".env")
});

if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing in .env");
}

if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing in .env");
}

const config = {
    port: Number(process.env.PORT) || 3000,
    databaseUrl: process.env.DATABASE_URL,
    jwtSecret: process.env.JWT_SECRET as string,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d"
};

export default config;