import type { AuthStaffRoleDto } from "#/shared/schemas/auth/auth-enums.schema";

export type EncounterClinicalStaffRole = AuthStaffRoleDto;

export interface EncounterRbacPermissions {
	readonly canAccessEncounterWorkspace: boolean;
	readonly canViewEncounterDetail: boolean;
	readonly canCreateDirectEmergency: boolean;
	readonly canReceiveFromQueue: boolean;
	readonly canCancelEncounter: boolean;
	readonly canTransitionEncounterStatus: boolean;
	readonly canPivotEncounterType: boolean;
	readonly canConfirmSafety: boolean;
	readonly canWriteSafetySuspectedItems: boolean;
	readonly canVerifyOrResolveSafetyItem: boolean;
	readonly canManageMedicalAlerts: boolean;
	readonly canSkipVaccinePlan: boolean;
	readonly canReportAdverseReaction: boolean;
	readonly canRecordVaccination: boolean;
	readonly canCloseEncounter: boolean;
	readonly canMarkPetDeceased: boolean;
	readonly canRecordVitalsAndIntake: boolean;
	readonly canManageTab3Orders: boolean;
	readonly canOrderDiagnostics: boolean;
	readonly canEnterDiagnosticResults: boolean;
	readonly canReviewDiagnosticResults: boolean;
	readonly canCancelDiagnosticOrders: boolean;
	readonly canManageEstimates: boolean;
	readonly canDecideEstimateOutcome: boolean;
	readonly canManageTreatmentConsents: boolean;
	readonly canAttachConsentEvidence: boolean;
	readonly canManageSurgeryRecords: boolean;
	readonly canRecordAnesthesiaMonitoring: boolean;
	readonly canDeleteAnesthesiaMonitoring: boolean;
	readonly canManageFollowUps: boolean;
	readonly canCompletePhoneFollowUps: boolean;
	readonly canIssueMedicalDocuments: boolean;
	readonly canCreateClinicalAmendments: boolean;
	readonly isReadOnlyMode: boolean;
}

export function getEncounterRbacPermissions(
	role: EncounterClinicalStaffRole | null | undefined,
): EncounterRbacPermissions {
	if (role === "ADMIN") {
		return {
			canAccessEncounterWorkspace: true,
			canViewEncounterDetail: true,
			canCreateDirectEmergency: true,
			canReceiveFromQueue: true,
			canCancelEncounter: true,
			canTransitionEncounterStatus: true,
			canPivotEncounterType: true,
			canConfirmSafety: true,
			canWriteSafetySuspectedItems: true,
			canVerifyOrResolveSafetyItem: true,
			canManageMedicalAlerts: true,
			canSkipVaccinePlan: true,
			canReportAdverseReaction: true,
			canRecordVaccination: true,
			canCloseEncounter: true,
			canMarkPetDeceased: true,
			canRecordVitalsAndIntake: true,
			canManageTab3Orders: true,
			canOrderDiagnostics: true,
			canEnterDiagnosticResults: true,
			canReviewDiagnosticResults: true,
			canCancelDiagnosticOrders: true,
			canManageEstimates: true,
			canDecideEstimateOutcome: true,
			canManageTreatmentConsents: true,
			canAttachConsentEvidence: true,
			canManageSurgeryRecords: true,
			canRecordAnesthesiaMonitoring: true,
			canDeleteAnesthesiaMonitoring: true,
			canManageFollowUps: true,
			canCompletePhoneFollowUps: true,
			canIssueMedicalDocuments: true,
			canCreateClinicalAmendments: true,
			isReadOnlyMode: false,
		};
	}

	if (role === "RECEPTIONIST") {
		return {
			canAccessEncounterWorkspace: true,
			canViewEncounterDetail: true,
			canCreateDirectEmergency: false,
			canReceiveFromQueue: false,
			canCancelEncounter: false,
			canTransitionEncounterStatus: false,
			canPivotEncounterType: false,
			canConfirmSafety: false,
			canWriteSafetySuspectedItems: false,
			canVerifyOrResolveSafetyItem: false,
			canManageMedicalAlerts: false,
			canSkipVaccinePlan: false,
			canReportAdverseReaction: false,
			canRecordVaccination: false,
			canCloseEncounter: false,
			canMarkPetDeceased: false,
			canRecordVitalsAndIntake: false,
			canManageTab3Orders: false,
			canOrderDiagnostics: false,
			canEnterDiagnosticResults: false,
			canReviewDiagnosticResults: false,
			canCancelDiagnosticOrders: false,
			canManageEstimates: false,
			canDecideEstimateOutcome: false,
			canManageTreatmentConsents: false,
			canAttachConsentEvidence: false,
			canManageSurgeryRecords: false,
			canRecordAnesthesiaMonitoring: false,
			canDeleteAnesthesiaMonitoring: false,
			canManageFollowUps: false,
			canCompletePhoneFollowUps: false,
			canIssueMedicalDocuments: false,
			canCreateClinicalAmendments: false,
			isReadOnlyMode: true,
		};
	}

	return {
		canAccessEncounterWorkspace: false,
		canViewEncounterDetail: false,
		canCreateDirectEmergency: false,
		canReceiveFromQueue: false,
		canCancelEncounter: false,
		canTransitionEncounterStatus: false,
		canPivotEncounterType: false,
		canConfirmSafety: false,
		canWriteSafetySuspectedItems: false,
		canVerifyOrResolveSafetyItem: false,
		canManageMedicalAlerts: false,
		canSkipVaccinePlan: false,
		canReportAdverseReaction: false,
		canRecordVaccination: false,
		canCloseEncounter: false,
		canMarkPetDeceased: false,
		canRecordVitalsAndIntake: false,
		canManageTab3Orders: false,
		canOrderDiagnostics: false,
		canEnterDiagnosticResults: false,
		canReviewDiagnosticResults: false,
		canCancelDiagnosticOrders: false,
		canManageEstimates: false,
		canDecideEstimateOutcome: false,
		canManageTreatmentConsents: false,
		canAttachConsentEvidence: false,
		canManageSurgeryRecords: false,
		canRecordAnesthesiaMonitoring: false,
		canDeleteAnesthesiaMonitoring: false,
		canManageFollowUps: false,
		canCompletePhoneFollowUps: false,
		canIssueMedicalDocuments: false,
		canCreateClinicalAmendments: false,
		isReadOnlyMode: true,
	};
}
