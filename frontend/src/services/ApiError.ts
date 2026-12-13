export class ApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const NETWORK_ERROR_MESSAGE = 'Unable to reach the server. Please check your connection and try again.';

/** Converts any thrown value into an ApiError so UI code handles a single shape. */
export const toApiError = (error: unknown): ApiError => {
  if (error instanceof ApiError) return error;
  return new ApiError('UNKNOWN_ERROR', 'Something went wrong. Please try again.');
};
