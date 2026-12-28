import { ZodError } from "zod";

export default function validate(schema, property) {
  return (req, res, next) => {
    try {
      req[property] = schema.parse(req[property]);
      next();
    } catch (error) {
      if (!(error instanceof ZodError)) {
        next(error);
        return;
      }

      const details = error.issues
        .map((issue) => {
          const path = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
          return `${path}${issue.message}`;
        })
        .join("; ");
      const validationError = new Error(`Invalid ${property}: ${details}`);
      validationError.statusCode = 400;
      next(validationError);
    }
  };
}
