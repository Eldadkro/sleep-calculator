export class DuplicateSessionError extends Error {
  constructor(message = "This sleep session has already been imported.") {
    super(message);
    this.name = "DuplicateSessionError";
  }
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}
