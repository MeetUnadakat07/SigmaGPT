const errorHandler = (err, req, res, next) => {
    const statusCode = err.statusCode || 500;

    if (statusCode >= 500) {
        console.error(err);
    }

    return res.status(statusCode).json({
        statusCode,
        data: null,
        message: statusCode == 500 ? "Something went wrong" : err.message,
        success: false,
        errors: err.errors || [],
    });
};

export { errorHandler };
