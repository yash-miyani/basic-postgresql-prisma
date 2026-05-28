import { Prisma } from "@prisma/client";

const notFound = (req, res, next) => {
  const error = new Error(`Route ${req.originalUrl} not found`);
  error.statusCode = 404;
  next(error);
};

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // Prisma Validation Error
  if (err instanceof Prisma.PrismaClientValidationError) {
    statusCode = 400;
    message = "Invalid data provided";
  }

  // Prisma Known Errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    // Unique Constraint Error
    if (err.code === "P2002") {
      const field = err.meta?.target?.[0] || "Field";
      statusCode = 409;
      message = `${field} already exists`;
    }

    // Record Not Found
    if (err.code === "P2025") {
      statusCode = 404;
      message = "Record not found";
    }

    // Foreign Key Constraint
    if (err.code === "P2003") {
      statusCode = 400;
      message = "Invalid reference ID";
    }
  }

  return res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    ...(process.env.NODE_ENV === "development" && {
      stack: err.stack,
    }),
  });
};

export { notFound, errorHandler };
