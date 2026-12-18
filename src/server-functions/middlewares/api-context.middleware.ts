import { createMiddleware } from "@tanstack/react-start";
import {
	deleteCookie,
	getCookie,
	getRequestHeader,
	getRequestProtocol,
	getRequestUrl,
	setCookie,
	setResponseHeader,
	setResponseStatus,
} from "@tanstack/react-start/server";
import { env } from "#/server/config/env";
import type { DomainErrorCode } from "#/server/domain/common/errors";
import {
	DomainError,
	UnauthorizedDomainError,
} from "#/server/domain/common/errors";
import { InfrastructureError } from "#/server/infrastructure/http/errors";
import { runWithApiRequestContext } from "#/server/infrastructure/http/request-context";
import { resolveUpstreamOrigin } from "#/server/infrastructure/http/request-origin";
import type { SessionCookieDirective } from "#/server/infrastructure/http/session-cookie";

const SESSION_COOKIE_NAME = "session_id";

const DOMAIN_ERROR_STATUS_MAP: Record<DomainErrorCode, number> = {
	DOMAIN_VALIDATION_ERROR: 400,
	UNAUTHORIZED: 401,
	FORBIDDEN: 403,
	NOT_FOUND: 404,
	CONFLICT: 409,
	INVALID_STATE_TRANSITION: 422,
	UNPROCESSABLE_ENTITY: 422,
};

function resolveRequestOrigin(): string {
	return resolveUpstreamOrigin({
		configuredOrigin: env.API_ORIGIN,
		headerOrigin: getRequestHeader("origin"),
		requestUrlOrigin: getRequestUrl({
			xForwardedHost: true,
			xForwardedProto: true,
		}).origin,
	});
}

async function executeApiContext<T>(options: {
	readonly requireSessionCookie: boolean;
	readonly signal: AbortSignal;
	readonly next: () => Promise<T>;
}): Promise<T> {
	const sessionId = getCookie(SESSION_COOKIE_NAME);
	const origin = resolveRequestOrigin();
	const isSecure = getRequestProtocol({ xForwardedProto: true }) === "https";
	setResponseHeader("Cache-Control", "no-store");

	const clearSessionCookie = () => {
		deleteCookie(SESSION_COOKIE_NAME, {
			path: "/",
			httpOnly: true,
			sameSite: "lax",
			secure: isSecure,
		});
	};

	const issueSessionCookie = (directive: SessionCookieDirective) => {
		setCookie(SESSION_COOKIE_NAME, directive.value, {
			path: directive.path ?? "/",
			httpOnly: directive.httpOnly ?? true,
			sameSite: directive.sameSite ?? "lax",
			secure: isSecure,
			maxAge: directive.maxAge,
			expires: directive.expires,
		});
	};

	try {
		if (options.requireSessionCookie && !sessionId) {
			throw new UnauthorizedDomainError(
				"Authentication required. Please sign in.",
			);
		}

		return await runWithApiRequestContext(
			{
				sessionId,
				origin,
				signal: options.signal,
				onSessionCookieIssued: issueSessionCookie,
				onSessionCookieCleared: clearSessionCookie,
			},
			() => options.next(),
		);
	} catch (error) {
		if (error instanceof DomainError) {
			if (error.code === "UNAUTHORIZED") {
				clearSessionCookie();
			}
			setResponseStatus(DOMAIN_ERROR_STATUS_MAP[error.code]);
			throw new Error(`[${error.code}] ${error.message}`);
		}

		if (error instanceof InfrastructureError) {
			setResponseStatus(502);
			throw new Error(`[${error.code}] ${error.message}`);
		}

		throw error;
	}
}

export const apiContextMiddleware = createMiddleware({
	type: "function",
}).server(async ({ next, signal }) => {
	return executeApiContext({
		requireSessionCookie: env.REQUIRE_SESSION_COOKIE,
		signal,
		next,
	});
});

export const publicApiContextMiddleware = createMiddleware({
	type: "function",
}).server(async ({ next, signal }) => {
	return executeApiContext({
		requireSessionCookie: false,
		signal,
		next,
	});
});
