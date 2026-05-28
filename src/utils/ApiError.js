class ApiError extends Error {
  constructor(statusCode, message) {
    super();
    this.statusCode = statusCode;
    this.message = message;
    this.success = false;

    Error.captureStackTrace(this, this.constructor);
  }
}

export default ApiError;
