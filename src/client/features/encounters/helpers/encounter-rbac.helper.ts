import type { AuthStaffRoleDto } from "#/shared/schemas/auth/auth-enums.schema";

export type EncounterClinicalStaffRole =
	| AuthStaffRoleDto
	| "CLINIC_OWNER"
	| "VETERINARIAN"
	| "VET_ASSISTANT";

export interface EncounterRbacPermissions {
	readonly canAccessEncounterWorkspace: boolean;
	readonly canViewEncounterDetail: boolean;
	readonly canCreateDirectEmergency: boolean;
	readonly canReceiveFromQueue: boolean;
	readonly canCancelEncounter: boolean;
	readonly canPrintMedicalDocuments: boolean;
	readonly canTransitionEncounterStatus: boolean;
	readonly canPivotEncounterType: boolean;
	readonly canConfirmSafety: boolean;
	readonly canCloseEncounter: boolean;
	readonly canMarkPetDeceased: boolean;
	readonly canRecordVitalsAndIntake: boolean;
	readonly isReadOnlyMode: boolean;
}

export function getEncounterRbacPermissions(
	role: EncounterClinicalStaffRole | null | undefined,
): EncounterRbacPermissions {
	if (role === "ADMIN" || role === "CLINIC_OWNER" || role === "VETERINARIAN") {
		return {
			canAccessEncounterWorkspace: true,
			canViewEncounterDetail: true,
			canCreateDirectEmergency: true,
			canReceiveFromQueue: true,
			canCancelEncounter: true,
			canPrintMedicalDocuments: true,
			canTransitionEncounterStatus: true,
			canPivotEncounterType: true,
			canConfirmSafety: true,
			canCloseEncounter: true,
			canMarkPetDeceased: true,
			canRecordVitalsAndIntake: true,
			isReadOnlyMode: false,
		};
	}

	if (role === "VET_ASSISTANT") {
		return {
			canAccessEncounterWorkspace: true,
			canViewEncounterDetail: true,
			canCreateDirectEmergency: false,
			canReceiveFromQueue: true,
			canCancelEncounter: false,
			canPrintMedicalDocuments: true,
			canTransitionEncounterStatus: false,
			canPivotEncounterType: false,
			canConfirmSafety: false,
			canCloseEncounter: false,
			canMarkPetDeceased: false,
			canRecordVitalsAndIntake: true,
			isReadOnlyMode: false,
		};
	}

	return {
		canAccessEncounterWorkspace: false,
		canViewEncounterDetail: false,
		canCreateDirectEmergency: false,
		canReceiveFromQueue: false,
		canCancelEncounter: false,
		canPrintMedicalDocuments: role === "RECEPTIONIST",
		canTransitionEncounterStatus: false,
		canPivotEncounterType: false,
		canConfirmSafety: false,
		canCloseEncounter: false,
		canMarkPetDeceased: false,
		canRecordVitalsAndIntake: false,
		isReadOnlyMode: true,
	};
}
