class ApiResponse {
  constructor(statusCode, message = "Success", data, pagination) {
    ((this.statusCode = statusCode),
      (this.success = statusCode >= 200 && statusCode < 300) || false,
      (this.message = message),
      (this.data = data),
      (this.pagination = pagination));
  }
}

export default ApiResponse;
