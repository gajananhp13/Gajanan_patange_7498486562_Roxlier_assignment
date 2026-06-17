export type FieldErrors = Record<string, string[]>;

export class AppError extends Error {
  statusCode: number;
  code: string;
  fieldErrors?: FieldErrors;

  constructor(statusCode: number, message: string, code = "APP_ERROR", fieldErrors?: FieldErrors) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}
