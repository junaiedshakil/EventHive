
import AppError from "./AppError";

export const isValidId = (value: string): boolean => {
    return /^\d+$/.test(value) && Number(value) > 0;
};

export const requireText = (
    value: unknown,
    field: string,
    maxLength = 255
): string => {
    if (
        typeof value !== "string" ||
        value.trim().length === 0 ||
        value.trim().length > maxLength
    ) {
        throw new AppError(
            400,
            `${field} must be a non-empty string with at most ${maxLength} characters`
        );
    }

    return value.trim();
};

export const requirePositiveInteger = (
    value: unknown,
    field: string
): number => {
    if (
        value === undefined ||
        value === null ||
        value === "" ||
        !Number.isInteger(Number(value)) ||
        Number(value) <= 0
    ) {
        throw new AppError(400, `${field} must be a positive integer`);
    }

    return Number(value);
};

export const requireNonNegativeNumber = (
    value: unknown,
    field: string
): number => {
    if (
        value === undefined ||
        value === null ||
        value === "" ||
        !Number.isFinite(Number(value)) ||
        Number(value) < 0
    ) {
        throw new AppError(400, `${field} must be a non-negative number`);
    }

    return Number(value);
};

export const requireValidDate = (
    value: unknown,
    field = "date"
): Date => {
    if (typeof value !== "string" || value.trim() === "") {
        throw new AppError(400, `${field} must be a valid date`);
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        throw new AppError(400, `${field} must be a valid date`);
    }

    return date;
};

export const requireObjectBody = (value: unknown): Record<string, unknown> => {
    if (
        value === null ||
        typeof value !== "object" ||
        Array.isArray(value)
    ) {
        throw new AppError(400, "Request body must be a JSON object");
    }

    return value as Record<string, unknown>;
};
