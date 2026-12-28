export interface ProblemDetails {
  type?: string;
  title?: string;
  status: number;
  detail?: string;
  code?: string;
  requestId?: string;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly problem: ProblemDetails | null,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface ApiFetchOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  /** Non-2xx statuses that still carry a normal JSON body (for example 503 from /health/ready). */
  allowStatus?: number[];
}

// Free hosting can take up to about a minute to wake up.
const TIMEOUT_MS = 70_000;

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function apiFetch<T>(
  path: string,
  { body, allowStatus = [], headers, ...init }: ApiFetchOptions = {},
): Promise<{ status: number; body: T }> {
  const response = await fetch(path, {
    credentials: 'same-origin',
    signal: AbortSignal.timeout(TIMEOUT_MS),
    ...init,
    headers: {
      Accept: 'application/json',
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const json = await readJson(response);

  if (!response.ok && !allowStatus.includes(response.status)) {
    const problem = (json as ProblemDetails | null) ?? null;
    throw new ApiError(
      response.status,
      problem,
      problem?.detail ?? `Request failed (${response.status})`,
    );
  }

  return { status: response.status, body: json as T };
}
