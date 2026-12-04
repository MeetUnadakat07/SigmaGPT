import { APIError } from "../utils/APIError.js";

const errorMiddleware = (err, req, res, next) => {
    const statusCode = err instanceof APIError ? err.statusCode : 500;

    const message = err.message || "Internal server error";

    return res.status(statusCode).json({
        success: false,
        statusCode,
        message,
        errors: err.errors || [],
    });
};

export { errorMiddleware };
