export type ApiErrorBody = {
  statusCode?: number;
  error?: string;
  message?: string | string[];
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly body?: ApiErrorBody,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
