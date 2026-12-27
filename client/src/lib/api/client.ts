import { logError } from "@lib/utils/errorHandler";
import { buildBody, mergeHeaders } from "./requestBuilder";
import { parseResponseBody, toApiError } from "./responseParser";
import { delay, getRetryCount, shouldRetry } from "./retryPolicy";
import {
	type ApiClientConfig,
	ApiError,
	type ApiErrorInterceptor,
	type ApiRequestContext,
	type ApiRequestInterceptor,
	type ApiRequestOptions,
	type ApiResponseInterceptor,
} from "./types";

const DEFAULT_RETRY_DELAY_MS = 300;
const DEFAULT_RETRY_RETRIES = 1;
const DEFAULT_TIMEOUT_MS = 10_000;

class ApiClient {
	private readonly _config: Required<ApiClientConfig>;
	private readonly _errorInterceptors: ApiErrorInterceptor[] = [];
	private readonly _requestInterceptors: ApiRequestInterceptor[] = [];
	private readonly _responseInterceptors: ApiResponseInterceptor[] = [];

	public constructor(config: ApiClientConfig = {}) {
		this._config = {
			defaultHeaders: config.defaultHeaders ?? {},
			retryDelayMs: config.retryDelayMs ?? DEFAULT_RETRY_DELAY_MS,
			retryRetries: config.retryRetries ?? DEFAULT_RETRY_RETRIES,
			timeoutMs: config.timeoutMs ?? DEFAULT_TIMEOUT_MS,
		};
	}

	public async delete<TResponse = unknown>(
		url: string,
		options: ApiRequestOptions = {},
	): Promise<TResponse> {
		return this.request<TResponse>(url, { ...options, method: "DELETE" });
	}

	public async get<TResponse = unknown>(
		url: string,
		options: ApiRequestOptions = {},
	): Promise<TResponse> {
		return this.request<TResponse>(url, { ...options, method: "GET" });
	}

	public async patch<TResponse = unknown>(
		url: string,
		body: ApiRequestOptions["body"],
		options: ApiRequestOptions = {},
	): Promise<TResponse> {
		return this.request<TResponse>(url, { ...options, body, method: "PATCH" });
	}

	public async post<TResponse = unknown>(
		url: string,
		body: ApiRequestOptions["body"],
		options: ApiRequestOptions = {},
	): Promise<TResponse> {
		return this.request<TResponse>(url, { ...options, body, method: "POST" });
	}

	public async put<TResponse = unknown>(
		url: string,
		body: ApiRequestOptions["body"],
		options: ApiRequestOptions = {},
	): Promise<TResponse> {
		return this.request<TResponse>(url, { ...options, body, method: "PUT" });
	}

	public async request<TResponse = unknown>(
		url: string,
		options: ApiRequestOptions = {},
	): Promise<TResponse> {
		const retryRetries = options.retries ?? this._config.retryRetries;
		if (retryRetries < 0) {
			throw new Error(
				`Unexpected API client state for ${options.method ?? "GET"} ${url}`,
			);
		}

		return this.attemptRequest<TResponse>(url, options, 0);
	}

	public useErrorInterceptor(interceptor: ApiErrorInterceptor): void {
		this._errorInterceptors.push(interceptor);
	}

	public useRequestInterceptor(interceptor: ApiRequestInterceptor): void {
		this._requestInterceptors.push(interceptor);
	}

	public useResponseInterceptor(interceptor: ApiResponseInterceptor): void {
		this._responseInterceptors.push(interceptor);
	}

	private async attemptRequest<TResponse>(
		url: string,
		options: ApiRequestOptions,
		attempt: number,
	): Promise<TResponse> {
		// The caller may have cancelled before the request, or while it waited to retry.
		options.signal?.throwIfAborted();

		const method = options.method ?? "GET";
		const { signal, timeoutId } = this.createRequestSignal(options);
		const headers = mergeHeaders(this._config.defaultHeaders, options.headers);

		const init: RequestInit = {
			...options,
			body: buildBody(options.body, headers),
			headers,
			method,
			signal,
		};

		let context: ApiRequestContext = { init, url };

		try {
			for (const interceptor of this._requestInterceptors) {
				// eslint-disable-next-line no-await-in-loop -- interceptors run in order; each receives the previous one's context
				context = await interceptor(context);
			}

			let response = await fetch(context.url, context.init);

			for (const interceptor of this._responseInterceptors) {
				// eslint-disable-next-line no-await-in-loop -- interceptors run in order; each receives the previous one's response
				response = await interceptor(response, context);
			}

			if (!response.ok) {
				throw await toApiError(response, method, context.url);
			}

			const body =
				response.status === 204 ? undefined : await parseResponseBody(response);
			// Cleared only now, so the timeout also covers reading the body.
			clearTimeout(timeoutId);

			return body as TResponse;
		} catch (error) {
			clearTimeout(timeoutId);

			const retryRetries = getRetryCount(
				method,
				options.retries,
				this._config.retryRetries,
			);
			if (attempt < retryRetries && shouldRetry(error)) {
				await delay(options.retryDelayMs ?? this._config.retryDelayMs);
				return this.attemptRequest<TResponse>(url, options, attempt + 1);
			}

			for (const interceptor of this._errorInterceptors) {
				// eslint-disable-next-line no-await-in-loop -- error interceptors run in registration order, one at a time
				await interceptor(error, context);
			}

			// A caller that cancels (such as TanStack Query on unmount) expects
			// the rejection, so it is not an error worth logging.
			if (options.signal?.aborted !== true) {
				logError(error, {
					componentName: "ApiClient",
					method,
					status: error instanceof ApiError ? error.status : undefined,
					url,
				});
			}

			throw error;
		}
	}

	private createRequestSignal(options: ApiRequestOptions): {
		signal: AbortSignal;
		timeoutId: ReturnType<typeof setTimeout>;
	} {
		const timeoutMs = options.timeoutMs ?? this._config.timeoutMs;
		const abortController = new AbortController();
		const timeoutId = setTimeout(() => {
			abortController.abort(new Error(`Request timeout after ${timeoutMs}ms`));
		}, timeoutMs);

		if (options.signal) {
			options.signal.addEventListener(
				"abort",
				() => {
					abortController.abort(options.signal?.reason);
				},
				{ once: true },
			);
		}

		return { signal: abortController.signal, timeoutId };
	}
}

export const apiClient = new ApiClient();
