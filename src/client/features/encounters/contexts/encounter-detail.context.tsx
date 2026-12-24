import { useQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";
import { getCurrentStaffQuery } from "#/client/caches/auth/queries/get-current-staff.query";
import type { MarkPetDeceasedFromEncounterMutationInput } from "#/client/caches/encounters/mutates/mark-pet-deceased-from-encounter.mutate";
import type {
	RecordEncounterPetWeightMutationInput,
	RecordEncounterPetWeightMutationResult,
} from "#/client/caches/encounters/mutates/record-encounter-pet-weight.mutate";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import type { AuthenticatedStaffDto } from "#/shared/schemas/auth/auth-responses.schema";
import type { EncounterDetailTabDto } from "#/shared/schemas/encounters/encounter-enums.schema";
import type {
	AddEncounterDiagnosisInput,
	CloseEncounterInput,
	ConfirmEncounterSafetyInput,
	PivotEncounterTypeInput,
	RecordVitalSignInput,
	RemoveEncounterDiagnosisInput,
	SaveClinicalNoteInput,
	SetPrimaryEncounterDiagnosisInput,
	TransitionEncounterStatusInput,
} from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { EncounterMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import type { MergedEncounterDetailView } from "../helpers/encounter-detail-merge.helper";
import type { EncounterRbacPermissions } from "../helpers/encounter-rbac.helper";
import { getEncounterRbacPermissions } from "../helpers/encounter-rbac.helper";
import { useEncounterDetail } from "../hooks/use-encounter-detail";
import { useEncounterDetailTabs } from "../hooks/use-encounter-detail-tabs";
import type {
	EncounterDocumentsSectionDto,
	EncounterSafetySectionDto,
} from "../models/encounters-route-search.model";

export interface EncounterDetailContextValue {
	readonly merged: MergedEncounterDetailView;
	readonly permissions: EncounterRbacPermissions;
	readonly currentStaff: AuthenticatedStaffDto | null;
	readonly isMobile: boolean;
	readonly activeTab: EncounterDetailTabDto;
	readonly activeSafetySection: EncounterSafetySectionDto;
	readonly activeDocumentsSection: EncounterDocumentsSectionDto;
	readonly highlightId: number | null;
	readonly setActiveTab: (
		nextTab: EncounterDetailTabDto,
		nextSafetySection?: EncounterSafetySectionDto,
		nextDocumentsSection?: EncounterDocumentsSectionDto,
	) => void;
	readonly setSafetySection: (nextSection: EncounterSafetySectionDto) => void;
	readonly setDocumentsSection: (
		nextDocSection: EncounterDocumentsSectionDto,
	) => void;
	readonly transitionStatus: (
		input: TransitionEncounterStatusInput,
	) => Promise<EncounterMutationResponse>;
	readonly isTransitioningStatus: boolean;
	readonly pivotType: (
		input: PivotEncounterTypeInput,
	) => Promise<EncounterMutationResponse>;
	readonly isPivotingType: boolean;
	readonly confirmSafety: (
		input: ConfirmEncounterSafetyInput,
	) => Promise<EncounterMutationResponse>;
	readonly isConfirmingSafety: boolean;
	readonly closeEncounter: (
		input: CloseEncounterInput,
	) => Promise<EncounterMutationResponse>;
	readonly isClosingEncounter: boolean;
	readonly markPetDeceased: (
		input: MarkPetDeceasedFromEncounterMutationInput,
	) => Promise<EncounterMutationResponse>;
	readonly isMarkingPetDeceased: boolean;
	readonly recordPetWeight: (
		input: RecordEncounterPetWeightMutationInput,
	) => Promise<RecordEncounterPetWeightMutationResult>;
	readonly isRecordingPetWeight: boolean;
	readonly recordVitalSign: (
		input: RecordVitalSignInput,
	) => Promise<EncounterMutationResponse>;
	readonly isRecordingVitalSign: boolean;
	readonly saveClinicalNote: (
		input: SaveClinicalNoteInput,
	) => Promise<EncounterMutationResponse>;
	readonly isSavingClinicalNote: boolean;
	readonly addDiagnosis: (
		input: AddEncounterDiagnosisInput,
	) => Promise<EncounterMutationResponse>;
	readonly isAddingDiagnosis: boolean;
	readonly setPrimaryDiagnosis: (
		input: SetPrimaryEncounterDiagnosisInput,
	) => Promise<EncounterMutationResponse>;
	readonly isSettingPrimaryDiagnosis: boolean;
	readonly removeDiagnosis: (
		input: RemoveEncounterDiagnosisInput,
	) => Promise<EncounterMutationResponse>;
	readonly isRemovingDiagnosis: boolean;
}

const EncounterDetailContext =
	createContext<EncounterDetailContextValue | null>(null);

export interface EncounterDetailProviderProps {
	readonly children: ReactNode;
}

export function EncounterDetailProvider({
	children,
}: EncounterDetailProviderProps) {
	const params = useParams({ strict: false });
	const rawEncounterId = Number(params.encounterId);
	const encounterId =
		Number.isInteger(rawEncounterId) && rawEncounterId > 0 ? rawEncounterId : 1;

	const isMobile = useIsMobile();
	const currentStaffQuery = useQuery(getCurrentStaffQuery());
	const currentStaff = currentStaffQuery.data ?? null;

	const permissions = useMemo(
		() => getEncounterRbacPermissions(currentStaff?.role),
		[currentStaff?.role],
	);

	const detailState = useEncounterDetail(encounterId);

	const defaultSafetySection = useMemo<EncounterSafetySectionDto>(() => {
		const { encounter, tabCounts } = detailState.merged.detail;
		const isUnassessed =
			encounter.allergyAssessmentStatus === "UNASSESSED" ||
			encounter.conditionAssessmentStatus === "UNASSESSED" ||
			detailState.merged.hasPendingInitialHealthReference;

		if (encounter.encounterType === "VACCINATION") {
			return "vaccines";
		}
		if (encounter.encounterType === "HEALTH_CHECK" && !isUnassessed) {
			return "vaccines";
		}

		const activeHighAlerts = (
			detailState.merged.allergyRecords?.medicalAlerts ?? []
		).filter((item) => item.isActive && item.severity !== "INFO").length;
		const activeAllergies = (
			detailState.merged.allergyRecords?.allergies ?? []
		).filter(
			(item) =>
				item.verificationStatus === "CONFIRMED" ||
				item.verificationStatus === "SUSPECTED",
		).length;
		const activeConditions = (
			detailState.merged.allergyRecords?.chronicConditions ?? []
		).filter((item) => item.conditionStatus !== "RESOLVED").length;

		if (
			!isUnassessed &&
			tabCounts.dueVaccineCount > 0 &&
			activeHighAlerts + activeAllergies + activeConditions === 0
		) {
			return "vaccines";
		}

		return "safety";
	}, [detailState.merged]);

	const defaultDocumentsSection = useMemo<EncounterDocumentsSectionDto>(() => {
		const { encounter } = detailState.merged.detail;
		if (
			encounter.encounterStatus === "CLOSED" ||
			encounter.encounterStatus === "CANCELLED" ||
			encounter.isEmergency
		) {
			return "documents";
		}
		return "follow-ups";
	}, [detailState.merged.detail]);

	const {
		activeTab,
		activeSafetySection,
		activeDocumentsSection,
		highlightId,
		setActiveTab,
		setSafetySection,
		setDocumentsSection,
	} = useEncounterDetailTabs({
		defaultSafetySection,
		defaultDocumentsSection,
	});

	const value = useMemo<EncounterDetailContextValue>(
		() => ({
			...detailState,
			permissions,
			currentStaff,
			isMobile,
			activeTab,
			activeSafetySection,
			activeDocumentsSection,
			highlightId,
			setActiveTab,
			setSafetySection,
			setDocumentsSection,
		}),
		[
			activeDocumentsSection,
			activeSafetySection,
			activeTab,
			currentStaff,
			detailState,
			highlightId,
			isMobile,
			permissions,
			setActiveTab,
			setDocumentsSection,
			setSafetySection,
		],
	);

	return (
		<EncounterDetailContext.Provider value={value}>
			{children}
		</EncounterDetailContext.Provider>
	);
}

export function useEncounterDetailContext(): EncounterDetailContextValue {
	const context = useContext(EncounterDetailContext);
	if (!context) {
		throw new Error(
			"useEncounterDetailContext must be used inside EncounterDetailProvider",
		);
	}
	return context;
}
