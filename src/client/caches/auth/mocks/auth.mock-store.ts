import type { AuthMockErrorCodeDto } from "#/shared/schemas/auth/auth-enums.schema";
import type { SignInCredentialsInput } from "#/shared/schemas/auth/auth-inputs.schema";
import { signInCredentialsSchema } from "#/shared/schemas/auth/auth-inputs.schema";
import type { SignInResponse } from "#/shared/schemas/auth/auth-responses.schema";
import { signInResponseSchema } from "#/shared/schemas/auth/auth-responses.schema";
import {
	AUTH_MOCK_LATENCY_MS,
	buildSeedMockSession,
	SEED_LOCKED_USERNAMES,
	SEED_WRONG_PASSWORD_PREFIX,
} from "./auth.mock-seed";

export class AuthMockError extends Error {
	readonly code: AuthMockErrorCodeDto;

	constructor(code: AuthMockErrorCodeDto, message: string) {
		super(message);
		this.name = "AuthMockError";
		this.code = code;
	}
}

function wait(ms: number): Promise<void> {
	return new Promise((resolve) => {
		setTimeout(resolve, ms);
	});
}

export async function signInInMockStore(
	input: SignInCredentialsInput,
): Promise<SignInResponse> {
	const credentials = signInCredentialsSchema.parse(input);
	await wait(AUTH_MOCK_LATENCY_MS);

	const normalizedUsername = credentials.username.trim().toLowerCase();
	if (
		SEED_LOCKED_USERNAMES.some(
			(lockedUsername) => lockedUsername === normalizedUsername,
		)
	) {
		throw new AuthMockError(
			"ACCOUNT_LOCKED",
			"Account is temporarily locked in client mock mode.",
		);
	}

	if (
		credentials.password.toLowerCase().startsWith(SEED_WRONG_PASSWORD_PREFIX)
	) {
		throw new AuthMockError(
			"INVALID_CREDENTIALS",
			"Invalid employee code or password in client mock mode.",
		);
	}

	return signInResponseSchema.parse(buildSeedMockSession(credentials.username));
}
