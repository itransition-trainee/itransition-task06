import "server-only"
import { HTTP_STATUS } from "../constants/http.constants"

export class AppError extends Error {
  public readonly statusCode: number

  public constructor(message: string, statusCode: number) {
    super(message)
    this.name = new.target.name
    this.statusCode = statusCode
  }
}

export class BadRequestError extends AppError {
  public constructor(message = "Bad request") {
    super(message, HTTP_STATUS.BAD_REQUEST)
  }
}

export class NotFoundError extends AppError {
  public constructor(message = "Resource not found") {
    super(message, HTTP_STATUS.NOT_FOUND)
  }
}

export class BadGatewayError extends AppError {
  public constructor(message = "Upstream media error") {
    super(message, HTTP_STATUS.BAD_GATEWAY)
  }
}
