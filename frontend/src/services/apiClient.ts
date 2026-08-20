import { ApiError, type ApiErrorBody } from '../types/api';
import { clearStoredAuth, getAccessToken } from '../utils/authStorage';

const API_URL = String(import.meta.env.VITE_API_URL ?? '');

type ApiRequestConfig = {
  method?: string;
  url: string;
  data?: unknown;
  formData?: FormData;
  headers?: HeadersInit;
};

export async function apiRequest<T>({
  method = 'GET',
  url,
  data,
  formData,
  headers,
}: ApiRequestConfig): Promise<T> {
  const token = getAccessToken();
  const response = await fetch(`${API_URL}${url}`, {
    method,
    headers: {
      ...(data ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: formData ?? (data ? JSON.stringify(data) : undefined),
  });

  if (response.ok) {
    return (await response.json()) as T;
  }

  const body = await readErrorBody(response);

  if (response.status === 401) {
    clearStoredAuth();
    window.dispatchEvent(new Event('auth:unauthorized'));
  }

  const message = Array.isArray(body?.message)
    ? body.message.join(' ')
    : (body?.message ?? response.statusText ?? 'Something went wrong.');
  throw new ApiError(message, response.status, body);
}

async function readErrorBody(response: Response): Promise<ApiErrorBody | undefined> {
  try {
    return (await response.json()) as ApiErrorBody;
  } catch {
    return undefined;
  }
}
