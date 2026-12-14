import { SEED_OWNER_EMPLOYEE } from "#/client/caches/employees/mocks/employees.mock-seed";
import type { SignInResponse } from "#/shared/schemas/auth/auth-responses.schema";

export const AUTH_MOCK_LATENCY_MS = 650;

export const SEED_LOCKED_USERNAMES = ["locked"] as const;
export const SEED_WRONG_PASSWORD_PREFIX = "wrong";

export function buildSeedMockSession(username: string): SignInResponse {
	const normalizedUsername = username.trim();
	return {
		staffId: SEED_OWNER_EMPLOYEE.employeeCode,
		username: normalizedUsername,
		displayName: SEED_OWNER_EMPLOYEE.fullName,
		roleLabel: SEED_OWNER_EMPLOYEE.roleLabel,
	};
}
