import { AsyncLocalStorage } from "node:async_hooks";
import type { SessionCookieDirective } from "./session-cookie";

export interface ApiRequestContext {
	readonly sessionId?: string;
	readonly origin?: string;
	readonly signal?: AbortSignal;
	readonly onSessionCookieIssued?: (cookie: SessionCookieDirective) => void;
	readonly onSessionCookieCleared?: () => void;
}

const apiRequestContextStorage = new AsyncLocalStorage<ApiRequestContext>();

export function runWithApiRequestContext<T>(
	context: ApiRequestContext,
	callback: () => T,
): T {
	return apiRequestContextStorage.run(context, callback);
}

export function getApiRequestContext(): ApiRequestContext | undefined {
	return apiRequestContextStorage.getStore();
}
