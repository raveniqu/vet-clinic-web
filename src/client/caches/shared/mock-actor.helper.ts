import type { QueryClient } from "@tanstack/react-query";
import { authKeys } from "#/client/caches/auth/keys";
import type { CurrentStaffResponse } from "#/shared/schemas/auth/auth-responses.schema";

export interface MockSessionActor {
	readonly staffId: number;
	readonly fullName: string;
	readonly role: "ADMIN" | "RECEPTIONIST";
}

export const FALLBACK_MOCK_ACTOR: MockSessionActor = {
	staffId: 1,
	fullName: "ผู้ดูแลระบบคลินิก",
	role: "ADMIN",
};

export function readMockActorFromQueryClient(
	queryClient: QueryClient,
): MockSessionActor {
	const staff = queryClient.getQueryData<CurrentStaffResponse>(
		authKeys.currentStaff(),
	);
	if (!staff) {
		return FALLBACK_MOCK_ACTOR;
	}
	return {
		staffId: staff.staffId,
		fullName: staff.fullName,
		role: staff.role,
	};
}
