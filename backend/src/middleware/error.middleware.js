const isValidErrorStatus = (status) =>
  Number.isInteger(status) && status >= 400 && status <= 599;

export default function errorMiddleware(err, req, res, next) {
  if (res.headersSent) {
    next(err);
    return;
  }

  const candidateStatus = err.statusCode ?? err.status;
  const status = isValidErrorStatus(candidateStatus) ? candidateStatus : 500;
  const isProduction = process.env.NODE_ENV === "production";
  const message =
    isProduction && status >= 500
      ? "Internal server error."
      : typeof err.message === "string" && err.message.length > 0
        ? err.message
        : "Internal server error.";

  if (status >= 500) {
    console.error("Unexpected server error:", err);
  }

  res.status(status).json({
    success: false,
    message,
  });
}
