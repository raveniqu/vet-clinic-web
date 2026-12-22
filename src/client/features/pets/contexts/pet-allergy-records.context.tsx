import { useParams } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { usePetAllergyRecordsQuery } from "#/client/features/pets/hooks/use-pets";
import type { SelectedSafetyDetailItem } from "#/client/shared/helpers/clinical-safety-display.helper";
import {
	partitionAllergies,
	partitionChronicConditions,
	partitionMedicalAlerts,
} from "#/client/shared/helpers/clinical-safety-display.helper";
import type {
	PetAllergyAssessmentStatusDto,
	PetClinicalRecordStatusDto,
	PetConditionAssessmentStatusDto,
} from "#/shared/schemas/pets/pet-enums.schema";
import type {
	PetAllergyDto,
	PetChronicConditionDto,
	PetMedicalAlertDto,
} from "#/shared/schemas/pets/pet-responses.schema";

interface PetAllergyRecordsContextValue {
	petId: string;
	petStatus: PetClinicalRecordStatusDto;
	isDeceased: boolean;
	allergyAssessmentStatus: PetAllergyAssessmentStatusDto;
	conditionAssessmentStatus: PetConditionAssessmentStatusDto;
	lastReviewedAt: string | null;
	lastReviewedByName: string | null;
	medicalAlerts: readonly PetMedicalAlertDto[];
	activeAllergies: readonly PetAllergyDto[];
	archivedAllergies: readonly PetAllergyDto[];
	hasCriticalAllergy: boolean;
	activeConditions: readonly PetChronicConditionDto[];
	resolvedConditions: readonly PetChronicConditionDto[];
	hasSevereCondition: boolean;
	selectedDetail: SelectedSafetyDetailItem | null;
	isDetailSheetOpen: boolean;
	openAllergyDetail: (allergyId: number) => void;
	openConditionDetail: (conditionId: number) => void;
	closeDetailSheet: () => void;
}

const PetAllergyRecordsContext =
	createContext<PetAllergyRecordsContextValue | null>(null);

export function PetAllergyRecordsProvider({
	children,
}: {
	children: ReactNode;
}) {
	const { petId } = useParams({ from: "/_private/pets/$petId" });
	const {
		data: {
			petStatus,
			allergyAssessmentStatus,
			conditionAssessmentStatus,
			lastReviewedAt,
			lastReviewedByName,
			medicalAlerts,
			allergies,
			chronicConditions,
		},
	} = usePetAllergyRecordsQuery(Number(petId));

	const [prevPetId, setPrevPetId] = useState(petId);
	const [selectedTarget, setSelectedTarget] = useState<
		{ kind: "ALLERGY"; id: number } | { kind: "CONDITION"; id: number } | null
	>(null);

	if (prevPetId !== petId) {
		setPrevPetId(petId);
		setSelectedTarget(null);
	}

	const activeMedicalAlerts = useMemo(
		() => partitionMedicalAlerts(medicalAlerts).activeAlerts,
		[medicalAlerts],
	);

	const { activeAllergies, archivedAllergies, hasCriticalAllergy } = useMemo(
		() => partitionAllergies(allergies),
		[allergies],
	);

	const { activeConditions, resolvedConditions, hasSevereCondition } = useMemo(
		() => partitionChronicConditions(chronicConditions),
		[chronicConditions],
	);

	const selectedDetail = useMemo<SelectedSafetyDetailItem | null>(() => {
		if (!selectedTarget) return null;

		if (selectedTarget.kind === "ALLERGY") {
			const match = allergies.find(
				(item) => item.allergyId === selectedTarget.id,
			);
			return match ? { kind: "ALLERGY", data: match } : null;
		}

		const match = chronicConditions.find(
			(item) => item.conditionId === selectedTarget.id,
		);
		return match ? { kind: "CONDITION", data: match } : null;
	}, [selectedTarget, allergies, chronicConditions]);

	const openAllergyDetail = useCallback((allergyId: number) => {
		setSelectedTarget({ kind: "ALLERGY", id: allergyId });
	}, []);

	const openConditionDetail = useCallback((conditionId: number) => {
		setSelectedTarget({ kind: "CONDITION", id: conditionId });
	}, []);

	const closeDetailSheet = useCallback(() => {
		setSelectedTarget(null);
	}, []);

	const value = useMemo<PetAllergyRecordsContextValue>(
		() => ({
			petId,
			petStatus,
			isDeceased: petStatus === "DECEASED",
			allergyAssessmentStatus,
			conditionAssessmentStatus,
			lastReviewedAt,
			lastReviewedByName,
			medicalAlerts: activeMedicalAlerts,
			activeAllergies,
			archivedAllergies,
			hasCriticalAllergy,
			activeConditions,
			resolvedConditions,
			hasSevereCondition,
			selectedDetail,
			isDetailSheetOpen: selectedDetail !== null,
			openAllergyDetail,
			openConditionDetail,
			closeDetailSheet,
		}),
		[
			petId,
			petStatus,
			allergyAssessmentStatus,
			conditionAssessmentStatus,
			lastReviewedAt,
			lastReviewedByName,
			activeMedicalAlerts,
			activeAllergies,
			archivedAllergies,
			hasCriticalAllergy,
			activeConditions,
			resolvedConditions,
			hasSevereCondition,
			selectedDetail,
			openAllergyDetail,
			openConditionDetail,
			closeDetailSheet,
		],
	);

	return (
		<PetAllergyRecordsContext.Provider value={value}>
			{children}
		</PetAllergyRecordsContext.Provider>
	);
}

export function usePetAllergyRecordsContext(): PetAllergyRecordsContextValue {
	const context = useContext(PetAllergyRecordsContext);
	if (!context) {
		throw new Error(
			"usePetAllergyRecordsContext must be used inside <PetAllergyRecordsProvider>",
		);
	}
	return context;
}
