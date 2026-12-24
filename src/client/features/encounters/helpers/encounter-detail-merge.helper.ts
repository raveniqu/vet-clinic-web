import { formatPetAge } from "#/client/shared/helpers/formatters";
import {
	isSyntheticMockOwner,
	isSyntheticMockPet,
} from "#/client/shared/helpers/mock-patient-guard.helper";
import {
	getOwnerDisplayName,
	isIncompleteEmergencyOwner,
} from "#/client/shared/helpers/owner-display.helper";
import {
	formatSpeciesDisplayLabel,
	resolveCoreSpeciesGroupFromCode,
} from "#/client/shared/helpers/pet-display.helper";
import type {
	EncounterDetailResponse,
	EncounterWeightSummaryDto,
} from "#/shared/schemas/encounters/encounter-responses.schema";
import type { OwnerDetailsResponse } from "#/shared/schemas/owners/owner-responses.schema";
import type {
	PetAllergyRecordsResponse,
	PetDetailResponse,
	PetVaccineBookResponse,
	PetWeightItemDto,
	PetWeightListResponse,
} from "#/shared/schemas/pets/pet-responses.schema";
import type {
	QueueAppointmentSummaryDto,
	QueueBoardResponse,
	QueueEntryDto,
} from "#/shared/schemas/queues/queue-responses.schema";

export interface MergeEncounterDetailParams {
	readonly baseDetail: EncounterDetailResponse;
	readonly petDetail?: PetDetailResponse;
	readonly petWeights?: PetWeightListResponse;
	readonly ownerDetail?: OwnerDetailsResponse;
	readonly allergyRecords?: PetAllergyRecordsResponse;
	readonly vaccineBook?: PetVaccineBookResponse;
	readonly queueBoard?: QueueBoardResponse;
}

export interface MergedEncounterDetailView {
	readonly detail: EncounterDetailResponse;
	readonly petDetail: PetDetailResponse | null;
	readonly allergyRecords: PetAllergyRecordsResponse | null;
	readonly vaccineBook: PetVaccineBookResponse | null;
	readonly recentWeights: readonly PetWeightItemDto[];
	readonly queueEntry: QueueEntryDto | null;
	readonly linkedAppointment: QueueAppointmentSummaryDto | null;
	readonly isSyntheticPet: boolean;
	readonly isSyntheticOwner: boolean;
	readonly canNavigatePetProfile: boolean;
	readonly canNavigateOwnerProfile: boolean;
	readonly hasIncompleteEmergencyProfile: boolean;
	readonly hasPendingInitialHealthReference: boolean;
}

function resolveMergedWeightSummary(params: {
	baseWeightSummary: EncounterWeightSummaryDto;
	petDetail?: PetDetailResponse;
	petWeights?: PetWeightListResponse;
}): EncounterWeightSummaryDto {
	const rawWeights = params.petWeights?.weights ?? [];
	if (rawWeights.length > 0) {
		const sortedDesc = [...rawWeights].sort(
			(a, b) => Date.parse(b.measuredAt) - Date.parse(a.measuredAt),
		);
		const latest = sortedDesc[0];
		const previous = sortedDesc[1] ?? null;
		const deltaKg =
			latest && previous
				? Number((latest.weightKg - previous.weightKg).toFixed(2))
				: null;

		return {
			latestWeightKg: latest?.weightKg ?? null,
			previousWeightKg: previous?.weightKg ?? null,
			deltaKg,
			latestMeasuredAt: latest?.measuredAt ?? null,
		};
	}

	if (params.petDetail?.latestWeightKg) {
		const latest = params.petDetail.latestWeightKg;
		const reg = params.petDetail.registrationWeightKg;
		const hasDistinctPrevious =
			reg !== null && Number(reg.toFixed(2)) !== Number(latest.toFixed(2));
		return {
			latestWeightKg: latest,
			previousWeightKg: hasDistinctPrevious ? reg : null,
			deltaKg:
				hasDistinctPrevious && reg !== null
					? Number((latest - reg).toFixed(2))
					: null,
			latestMeasuredAt: params.petDetail.updatedAt,
		};
	}

	return params.baseWeightSummary;
}

export function mergeEncounterDetailData(
	params: MergeEncounterDetailParams,
): MergedEncounterDetailView {
	const { baseDetail, petDetail, petWeights, ownerDetail, queueBoard } = params;
	const allergyRecords = params.allergyRecords ?? null;
	const vaccineBook = params.vaccineBook ?? null;

	const isSyntheticPet = isSyntheticMockPet({
		petId: baseDetail.encounter.petId,
		petCode: baseDetail.encounter.petCode,
	});
	const isSyntheticOwner = isSyntheticMockOwner({
		ownerId: baseDetail.encounter.ownerId,
		ownerCode: baseDetail.encounter.ownerCode,
	});

	const queueEntry =
		baseDetail.encounter.queueEntryId !== null && queueBoard
			? (queueBoard.queueEntries.find(
					(entry) => entry.queueEntryId === baseDetail.encounter.queueEntryId,
				) ?? null)
			: null;

	const linkedAppointment = queueEntry?.appointmentSummary ?? null;

	const hasIncompleteOwner = ownerDetail
		? isIncompleteEmergencyOwner(ownerDetail)
		: false;
	const nextCompleteness = ownerDetail
		? hasIncompleteOwner
			? "EMERGENCY_MINIMAL"
			: "COMPLETE"
		: baseDetail.encounter.registrationCompleteness;

	const mergedAllergyStatus =
		allergyRecords?.allergyAssessmentStatus ??
		baseDetail.encounter.allergyAssessmentStatus;
	const mergedConditionStatus =
		allergyRecords?.conditionAssessmentStatus ??
		baseDetail.encounter.conditionAssessmentStatus;

	const nextPetStatus =
		allergyRecords?.petStatus === "DECEASED"
			? "DECEASED"
			: (petDetail?.status ?? baseDetail.encounter.petStatus);

	const activeAllergyCount = allergyRecords
		? allergyRecords.allergies.filter(
				(item) =>
					item.verificationStatus === "CONFIRMED" ||
					item.verificationStatus === "SUSPECTED",
			).length
		: 0;
	const activeConditionCount = allergyRecords
		? allergyRecords.chronicConditions.filter(
				(item) => item.conditionStatus !== "RESOLVED",
			).length
		: 0;
	const nextSafetyRiskCount = allergyRecords
		? activeAllergyCount +
			activeConditionCount +
			allergyRecords.medicalAlerts.filter((item) => item.isActive).length +
			(vaccineBook?.safetyAlerts.length ?? 0)
		: baseDetail.tabCounts.safetyRiskCount;

	const nextDueVaccineCount = vaccineBook
		? vaccineBook.urgentPlanCount
		: baseDetail.tabCounts.dueVaccineCount;

	const nextEncounter = {
		...baseDetail.encounter,
		petName: petDetail?.petName ?? baseDetail.encounter.petName,
		petCode: petDetail?.petCode ?? baseDetail.encounter.petCode,
		petStatus: nextPetStatus,
		speciesGroup: petDetail
			? resolveCoreSpeciesGroupFromCode(petDetail.speciesGroup)
			: baseDetail.encounter.speciesGroup,
		speciesName: petDetail
			? formatSpeciesDisplayLabel(petDetail.speciesCode)
			: baseDetail.encounter.speciesName,
		breedName: petDetail
			? petDetail.breedCode?.trim() || "ไม่ระบุสายพันธุ์"
			: baseDetail.encounter.breedName,
		ownerName: ownerDetail
			? getOwnerDisplayName(ownerDetail)
			: baseDetail.encounter.ownerName,
		ownerCode: ownerDetail?.ownerCode ?? baseDetail.encounter.ownerCode,
		ownerPhone: ownerDetail
			? ownerDetail.phoneNumber
			: baseDetail.encounter.ownerPhone,
		ownerIsJuristic: ownerDetail
			? ownerDetail.ownerType === "JURISTIC"
			: baseDetail.encounter.ownerIsJuristic,
		registrationCompleteness: nextCompleteness,
		allergyAssessmentStatus: mergedAllergyStatus,
		conditionAssessmentStatus: mergedConditionStatus,
	};

	const nextDemographics = petDetail
		? {
				sex: petDetail.sex,
				reproductiveStatus: petDetail.reproductiveStatus,
				ageLabel: formatPetAge(
					petDetail.dateOfBirth,
					petDetail.isEstimatedDateOfBirth,
					"ไม่ระบุอายุ",
				),
				dateOfBirth: petDetail.dateOfBirth,
				birthDateIsEstimated: petDetail.isEstimatedDateOfBirth,
				color: petDetail.color,
				initialWeightKg: petDetail.registrationWeightKg,
				temperament: petDetail.temperament,
				microchipNumber: petDetail.microchipNumber,
			}
		: baseDetail.patientDemographics;

	const mergedInitialAllergyHistory =
		petDetail?.initialAllergyHistory ?? baseDetail.initialAllergyHistory;
	const mergedInitialMedicalHistory =
		petDetail?.initialMedicalHistory ?? baseDetail.initialMedicalHistory;
	const hasPendingInitialHealthReference =
		(Boolean(mergedInitialAllergyHistory?.trim()) ||
			Boolean(mergedInitialMedicalHistory?.trim())) &&
		(mergedAllergyStatus === "UNASSESSED" ||
			mergedConditionStatus === "UNASSESSED");

	const mergedFollowUps = baseDetail.followUps.map((item) => ({
		...item,
		petName: nextEncounter.petName,
		petCode: nextEncounter.petCode,
		speciesName: nextEncounter.speciesName,
		speciesGroup: nextEncounter.speciesGroup,
		breedName: nextEncounter.breedName,
		petStatus: nextEncounter.petStatus,
		ownerName: nextEncounter.ownerName,
		ownerPhone: nextEncounter.ownerPhone?.trim() || item.ownerPhone,
	}));

	const detail: EncounterDetailResponse = {
		...baseDetail,
		encounter: nextEncounter,
		patientDemographics: nextDemographics,
		weightSummary: resolveMergedWeightSummary({
			baseWeightSummary: baseDetail.weightSummary,
			petDetail,
			petWeights,
		}),
		initialAllergyHistory: mergedInitialAllergyHistory,
		initialMedicalHistory: mergedInitialMedicalHistory,
		safetyReviewedAt:
			baseDetail.safetyReviewedAt ?? allergyRecords?.lastReviewedAt ?? null,
		safetyReviewedByName:
			baseDetail.safetyReviewedByName ??
			allergyRecords?.lastReviewedByName ??
			null,
		followUps: mergedFollowUps,
		tabCounts: {
			...baseDetail.tabCounts,
			safetyRiskCount: nextSafetyRiskCount,
			dueVaccineCount: nextDueVaccineCount,
		},
		closeReadiness: {
			...baseDetail.closeReadiness,
			hasSafetyAssessment:
				mergedAllergyStatus !== "UNASSESSED" &&
				mergedConditionStatus !== "UNASSESSED",
		},
	};

	const recentWeights = [...(petWeights?.weights ?? [])].sort(
		(a, b) => Date.parse(b.measuredAt) - Date.parse(a.measuredAt),
	);

	return {
		detail,
		petDetail: petDetail ?? null,
		allergyRecords,
		vaccineBook,
		recentWeights,
		queueEntry,
		linkedAppointment,
		isSyntheticPet,
		isSyntheticOwner,
		canNavigatePetProfile: !isSyntheticPet,
		canNavigateOwnerProfile: !isSyntheticOwner,
		hasIncompleteEmergencyProfile:
			nextCompleteness === "EMERGENCY_MINIMAL" || hasIncompleteOwner,
		hasPendingInitialHealthReference,
	};
}
