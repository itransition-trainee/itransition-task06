import "server-only"

export const HTTP_STATUS = {
  OK: 200,
  PARTIAL_CONTENT: 206,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  BAD_GATEWAY: 502,
  INTERNAL_SERVER_ERROR: 500,
} as const
