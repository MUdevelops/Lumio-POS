/** Errors that are safe to show to the cashier. Anything else becomes a generic "Something went wrong". */
class AppError extends Error {
  constructor(code, message, data) {
    super(message);
    this.code = code;
    this.data = data;
  }
}
module.exports = { AppError };
