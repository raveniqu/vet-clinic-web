export const SAFE_COOKIE_VALUE_PATTERN = /^[^\s;]+$/;

export type SessionCookieSameSite = "lax" | "strict" | "none";

export interface SessionCookieDirective {
	readonly value: string;
	readonly maxAge?: number;
	readonly expires?: Date;
	readonly path?: string;
	readonly httpOnly?: boolean;
	readonly sameSite?: SessionCookieSameSite;
}

function readSetCookieHeaders(headers: Headers): readonly string[] {
	if (typeof headers.getSetCookie === "function") {
		return headers.getSetCookie();
	}

	const raw = headers.get("set-cookie");
	return raw ? [raw] : [];
}

function parseSameSite(value: string): SessionCookieSameSite | undefined {
	const normalized = value.trim().toLowerCase();
	if (
		normalized === "lax" ||
		normalized === "strict" ||
		normalized === "none"
	) {
		return normalized;
	}
	return undefined;
}

function parseSetCookieLine(
	headerLine: string,
	targetCookieName: string,
): SessionCookieDirective | null {
	const segments = headerLine.split(";");
	const nameValueSegment = segments[0];
	if (!nameValueSegment) {
		return null;
	}

	const separatorIndex = nameValueSegment.indexOf("=");
	if (separatorIndex <= 0) {
		return null;
	}

	const cookieName = nameValueSegment.slice(0, separatorIndex).trim();
	if (cookieName !== targetCookieName) {
		return null;
	}

	const cookieValue = nameValueSegment.slice(separatorIndex + 1).trim();
	if (!cookieValue || !SAFE_COOKIE_VALUE_PATTERN.test(cookieValue)) {
		return null;
	}

	let maxAge: number | undefined;
	let expires: Date | undefined;
	let path: string | undefined;
	let httpOnly: boolean | undefined;
	let sameSite: SessionCookieSameSite | undefined;

	for (const rawAttribute of segments.slice(1)) {
		const trimmedAttribute = rawAttribute.trim();
		if (!trimmedAttribute) {
			continue;
		}

		const attrSeparatorIndex = trimmedAttribute.indexOf("=");
		if (attrSeparatorIndex === -1) {
			if (trimmedAttribute.toLowerCase() === "httponly") {
				httpOnly = true;
			}
			continue;
		}

		const attrName = trimmedAttribute
			.slice(0, attrSeparatorIndex)
			.trim()
			.toLowerCase();
		const attrValue = trimmedAttribute.slice(attrSeparatorIndex + 1).trim();

		switch (attrName) {
			case "max-age": {
				const parsedMaxAge = Number(attrValue);
				if (Number.isFinite(parsedMaxAge) && parsedMaxAge >= 0) {
					maxAge = Math.trunc(parsedMaxAge);
				}
				break;
			}
			case "expires": {
				const parsedDate = new Date(attrValue);
				if (!Number.isNaN(parsedDate.getTime())) {
					expires = parsedDate;
				}
				break;
			}
			case "path": {
				if (attrValue.length > 0) {
					path = attrValue;
				}
				break;
			}
			case "samesite": {
				sameSite = parseSameSite(attrValue);
				break;
			}
			default:
				break;
		}
	}

	if (maxAge === 0) {
		return null;
	}

	return {
		value: cookieValue,
		maxAge,
		expires,
		path,
		httpOnly,
		sameSite,
	};
}

export function extractSessionCookieFromHeaders(
	headers: Headers,
	cookieName = "session_id",
): SessionCookieDirective | null {
	const lines = readSetCookieHeaders(headers);
	let matched: SessionCookieDirective | null = null;

	for (const line of lines) {
		const parsed = parseSetCookieLine(line, cookieName);
		if (parsed) {
			matched = parsed;
		}
	}

	return matched;
}
