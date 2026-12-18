import { AuthenticatedStaff } from "#/server/domain/auth/entities/authenticated-staff.entity";
import type { IAuthRepository } from "#/server/domain/auth/interfaces/auth.interface";
import type { LoginCredentials } from "#/server/domain/auth/value-objects/login-credentials.vo";
import { UnauthorizedDomainError } from "#/server/domain/common/errors";
import type { ApiClient } from "../http/api-client";
import { UpstreamServiceError } from "../http/errors";
import { getApiRequestContext } from "../http/request-context";
import type { SessionCookieDirective } from "../http/session-cookie";
import { extractSessionCookieFromHeaders } from "../http/session-cookie";
import type { AuthApiMeResponse } from "./auth-api.schemas";
import {
	authApiLoginRequestSchema,
	authApiMeResponseSchema,
} from "./auth-api.schemas";

const SHORT_SESSION_MAX_AGE_SECONDS = 12 * 60 * 60;
const REMEMBER_ME_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;
const SESSION_COOKIE_NAME = "session_id";

export class ApiAuthRepository implements IAuthRepository {
	constructor(
		private readonly apiClient: ApiClient,
		private readonly requireSessionCookie: boolean,
	) {}

	async signIn(credentials: LoginCredentials): Promise<AuthenticatedStaff> {
		const requestContext = getApiRequestContext();
		const requestBody = authApiLoginRequestSchema.parse({
			username: credentials.username,
			password: credentials.password,
			remember_me: credentials.rememberMe,
		});

		const responseHeaders = await this.apiClient.postNoContent(
			"/api/v1/auth/login",
			requestBody,
			{
				sessionIdOverride: null,
				includeOrigin: true,
			},
		);

		const extractedCookie = extractSessionCookieFromHeaders(
			responseHeaders,
			SESSION_COOKIE_NAME,
		);
		if (this.requireSessionCookie && !extractedCookie) {
			throw new UpstreamServiceError(
				"Upstream login response did not include a session_id cookie.",
			);
		}

		const fallbackMaxAgeSeconds = credentials.rememberMe
			? REMEMBER_ME_MAX_AGE_SECONDS
			: SHORT_SESSION_MAX_AGE_SECONDS;
		const issuedDirective: SessionCookieDirective | null = extractedCookie
			? {
					...extractedCookie,
					maxAge:
						extractedCookie.maxAge ??
						(extractedCookie.expires ? undefined : fallbackMaxAgeSeconds),
				}
			: null;

		const meWire = await this.apiClient.getJson(
			"/api/v1/auth/me",
			authApiMeResponseSchema,
			{
				sessionIdOverride: issuedDirective?.value ?? null,
			},
		);
		const staff = this.toEntity(meWire);

		if (issuedDirective) {
			requestContext?.onSessionCookieIssued?.(issuedDirective);
		}

		return staff;
	}

	async signOut(): Promise<void> {
		const requestContext = getApiRequestContext();
		if (this.requireSessionCookie && !requestContext?.sessionId) {
			requestContext?.onSessionCookieCleared?.();
			return;
		}

		try {
			await this.apiClient.postNoContent("/api/v1/auth/logout", undefined, {
				includeOrigin: true,
			});
		} catch (error) {
			if (!(error instanceof UnauthorizedDomainError)) {
				throw error;
			}
		}

		requestContext?.onSessionCookieCleared?.();
	}

	async getCurrentStaff(): Promise<AuthenticatedStaff | null> {
		const requestContext = getApiRequestContext();
		if (this.requireSessionCookie && !requestContext?.sessionId) {
			return null;
		}

		try {
			const wire = await this.apiClient.getJson(
				"/api/v1/auth/me",
				authApiMeResponseSchema,
			);
			return this.toEntity(wire);
		} catch (error) {
			if (error instanceof UnauthorizedDomainError) {
				requestContext?.onSessionCookieCleared?.();
				return null;
			}
			throw error;
		}
	}

	private toEntity(wire: AuthApiMeResponse): AuthenticatedStaff {
		return AuthenticatedStaff.reconstitute(wire.id, {
			username: wire.username,
			fullName: wire.full_name,
			role: wire.role,
		});
	}
}
