import type { AuthStaffRoleDto } from "#/shared/schemas/auth/auth-enums.schema";

export type EncounterClinicalStaffRole =
	| AuthStaffRoleDto
	| "CLINIC_OWNER"
	| "VETERINARIAN"
	| "VET_ASSISTANT";

export interface EncounterRbacPermissions {
	readonly canAccessEncounterWorkspace: boolean;
	readonly canCreateDirectEmergency: boolean;
	readonly canReceiveFromQueue: boolean;
	readonly canCancelEncounter: boolean;
	readonly canPrintMedicalDocuments: boolean;
	readonly isReadOnlyMode: boolean;
}

export function getEncounterRbacPermissions(
	role: EncounterClinicalStaffRole | null | undefined,
): EncounterRbacPermissions {
	if (role === "ADMIN" || role === "CLINIC_OWNER" || role === "VETERINARIAN") {
		return {
			canAccessEncounterWorkspace: true,
			canCreateDirectEmergency: true,
			canReceiveFromQueue: true,
			canCancelEncounter: true,
			canPrintMedicalDocuments: true,
			isReadOnlyMode: false,
		};
	}

	if (role === "VET_ASSISTANT") {
		return {
			canAccessEncounterWorkspace: true,
			canCreateDirectEmergency: false,
			canReceiveFromQueue: true,
			canCancelEncounter: false,
			canPrintMedicalDocuments: true,
			isReadOnlyMode: false,
		};
	}

	return {
		canAccessEncounterWorkspace: false,
		canCreateDirectEmergency: false,
		canReceiveFromQueue: false,
		canCancelEncounter: false,
		canPrintMedicalDocuments: role === "RECEPTIONIST",
		isReadOnlyMode: true,
	};
}
