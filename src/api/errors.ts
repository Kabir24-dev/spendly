import axios from 'axios';

export type ApiErrorKind =
  | 'network'
  | 'timeout'
  | 'validation'
  | 'auth'
  | 'forbidden'
  | 'notFound'
  | 'rateLimit'
  | 'server'
  | 'unknown';

export type ApiError = {
  status: number | null;
  kind: ApiErrorKind;
  message: string;
};

type StrapiErrorBody = { error?: { message?: string } };

export function toApiError(error: unknown): ApiError {
  if (!axios.isAxiosError(error)) {
    return { status: null, kind: 'unknown', message: 'Something went wrong. Please try again.' };
  }

  if (!error.response) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return { status: null, kind: 'timeout', message: 'The server took too long to answer. Try again.' };
    }
    return {
      status: null,
      kind: 'network',
      message: "Can't reach the server. Check your Wi-Fi and that the API is running.",
    };
  }

  const status = error.response.status;
  const serverMessage = (error.response.data as StrapiErrorBody | undefined)?.error?.message;

  if (status === 400 || status === 422) {
    return { status, kind: 'validation', message: serverMessage ?? 'Please check what you entered.' };
  }
  if (status === 401) {
    return { status, kind: 'auth', message: 'Your session has expired. Please log in again.' };
  }
  if (status === 403) {
    return { status, kind: 'forbidden', message: 'You are not allowed to do that.' };
  }
  if (status === 404) {
    return { status, kind: 'notFound', message: 'We could not find that.' };
  }
  if (status === 429) {
    return { status, kind: 'rateLimit', message: 'Too many attempts. Wait a few minutes and try again.' };
  }
  if (status >= 500) {
    return { status, kind: 'server', message: 'The server had a problem. Try again later.' };
  }
  return { status, kind: 'unknown', message: serverMessage ?? 'Something went wrong.' };
}