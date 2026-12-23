import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type { PetStatusDto } from "#/shared/schemas/pets/pet-enums.schema";
import type {
	CreatePetAllergyInput,
	CreatePetChronicConditionInput,
	CreatePetMedicalAlertInput,
	DeactivatePetMedicalAlertInput,
	UpdatePetAllergyStatusInput,
	UpdatePetChronicConditionStatusInput,
} from "#/shared/schemas/pets/pet-inputs.schema";
import {
	createPetAllergyInputSchema,
	createPetChronicConditionInputSchema,
	createPetMedicalAlertInputSchema,
	deactivatePetMedicalAlertInputSchema,
	petIdParamSchema,
	updatePetAllergyStatusInputSchema,
	updatePetChronicConditionStatusInputSchema,
} from "#/shared/schemas/pets/pet-inputs.schema";
import type {
	PetAllergyDto,
	PetAllergyRecordsResponse,
	PetChronicConditionDto,
	PetMedicalAlertDto,
} from "#/shared/schemas/pets/pet-responses.schema";
import {
	petAllergyRecordsResponseSchema,
	petAllergySchema,
	petChronicConditionSchema,
	petMedicalAlertSchema,
} from "#/shared/schemas/pets/pet-responses.schema";
import type { PetAllergyRecordsSeedScenario } from "./pet-allergy-records.mock-seed";
import { SEED_ALLERGY_RECORDS_SCENARIOS_BY_PET_ID } from "./pet-allergy-records.mock-seed";

interface PetAllergyRecordsStoreState {
	readonly petStatus: PetAllergyRecordsSeedScenario["petStatus"];
	readonly allergyAssessmentStatus: PetAllergyRecordsSeedScenario["allergyAssessmentStatus"];
	readonly conditionAssessmentStatus: PetAllergyRecordsSeedScenario["conditionAssessmentStatus"];
	readonly lastReviewedAt: string | null;
	readonly lastReviewedByName: string | null;
	readonly medicalAlerts: readonly PetMedicalAlertDto[];
	readonly allergies: readonly PetAllergyDto[];
	readonly chronicConditions: readonly PetChronicConditionDto[];
}

function createNeutralAllergyRecordsDefault(): PetAllergyRecordsStoreState {
	return {
		petStatus: "ACTIVE",
		allergyAssessmentStatus: "UNASSESSED",
		conditionAssessmentStatus: "UNASSESSED",
		lastReviewedAt: null,
		lastReviewedByName: null,
		medicalAlerts: [],
		allergies: [],
		chronicConditions: [],
	};
}

const scenarioByPetId = new Map<number, PetAllergyRecordsStoreState>(
	Object.entries(SEED_ALLERGY_RECORDS_SCENARIOS_BY_PET_ID).map(
		([petId, scenario]) => [
			Number(petId),
			{
				...structuredClone(scenario),
				medicalAlerts: scenario.medicalAlerts.map((item) =>
					petMedicalAlertSchema.parse(item),
				),
			},
		],
	),
);

let nextAlertId =
	Math.max(
		0,
		...Object.values(SEED_ALLERGY_RECORDS_SCENARIOS_BY_PET_ID).flatMap((s) =>
			s.medicalAlerts.map((item) => item.alertId),
		),
	) + 1;

let nextAllergyId =
	Math.max(
		0,
		...Object.values(SEED_ALLERGY_RECORDS_SCENARIOS_BY_PET_ID).flatMap((s) =>
			s.allergies.map((item) => item.allergyId),
		),
	) + 1;

let nextConditionId =
	Math.max(
		0,
		...Object.values(SEED_ALLERGY_RECORDS_SCENARIOS_BY_PET_ID).flatMap((s) =>
			s.chronicConditions.map((item) => item.conditionId),
		),
	) + 1;

function resolveAllergyAssessmentStatusFromList(
	allergies: readonly PetAllergyDto[],
	currentStatus: PetAllergyRecordsResponse["allergyAssessmentStatus"],
): PetAllergyRecordsResponse["allergyAssessmentStatus"] {
	const hasActive = allergies.some(
		(item) =>
			item.verificationStatus === "CONFIRMED" ||
			item.verificationStatus === "SUSPECTED",
	);
	if (hasActive) return "HAS_ALLERGIES";
	if (allergies.length > 0 || currentStatus === "NO_KNOWN_ALLERGIES") {
		return "NO_KNOWN_ALLERGIES";
	}
	return currentStatus;
}

function resolveConditionAssessmentStatusFromList(
	conditions: readonly PetChronicConditionDto[],
	currentStatus: PetAllergyRecordsResponse["conditionAssessmentStatus"],
): PetAllergyRecordsResponse["conditionAssessmentStatus"] {
	const hasActive = conditions.some(
		(item) => item.conditionStatus !== "RESOLVED",
	);
	if (hasActive) return "HAS_CONDITIONS";
	if (conditions.length > 0 || currentStatus === "NO_KNOWN_CONDITIONS") {
		return "NO_KNOWN_CONDITIONS";
	}
	return currentStatus;
}

function getOrInitializeScenario(petId: number): PetAllergyRecordsStoreState {
	const existing = scenarioByPetId.get(petId);
	if (existing) {
		return existing;
	}
	const neutral = createNeutralAllergyRecordsDefault();
	scenarioByPetId.set(petId, neutral);
	return neutral;
}

export function getPetAllergyRecordsSnapshotSync(
	petId: number,
): PetAllergyRecordsResponse {
	const { petId: validatedPetId } = petIdParamSchema.parse({ petId });
	const scenario = getOrInitializeScenario(validatedPetId);

	return petAllergyRecordsResponseSchema.parse({
		petId: validatedPetId,
		petStatus: scenario.petStatus,
		allergyAssessmentStatus: scenario.allergyAssessmentStatus,
		conditionAssessmentStatus: scenario.conditionAssessmentStatus,
		lastReviewedAt: scenario.lastReviewedAt,
		lastReviewedByName: scenario.lastReviewedByName,
		medicalAlerts: scenario.medicalAlerts,
		allergies: scenario.allergies,
		chronicConditions: scenario.chronicConditions,
	});
}

export async function getPetAllergyRecordsSnapshot(
	petId: number,
): Promise<PetAllergyRecordsResponse> {
	return getPetAllergyRecordsSnapshotSync(petId);
}

export function confirmSafetyAssessmentInAllergyStore(params: {
	petId: number;
	confirmNoKnownAllergies: boolean;
	confirmNoKnownConditions: boolean;
	reviewedByName: string;
}): PetAllergyRecordsResponse {
	const { petId: validatedPetId } = petIdParamSchema.parse({
		petId: params.petId,
	});
	const existing = getOrInitializeScenario(validatedPetId);
	const hasActiveAllergy = existing.allergies.some(
		(item) =>
			item.verificationStatus === "CONFIRMED" ||
			item.verificationStatus === "SUSPECTED",
	);
	const hasActiveCondition = existing.chronicConditions.some(
		(item) => item.conditionStatus !== "RESOLVED",
	);

	const nextAllergyStatus =
		params.confirmNoKnownAllergies && !hasActiveAllergy
			? "NO_KNOWN_ALLERGIES"
			: existing.allergyAssessmentStatus;
	const nextConditionStatus =
		params.confirmNoKnownConditions && !hasActiveCondition
			? "NO_KNOWN_CONDITIONS"
			: existing.conditionAssessmentStatus;

	scenarioByPetId.set(validatedPetId, {
		...existing,
		allergyAssessmentStatus: nextAllergyStatus,
		conditionAssessmentStatus: nextConditionStatus,
		lastReviewedAt: getTodayBangkokIsoDate(),
		lastReviewedByName: params.reviewedByName,
	});

	return getPetAllergyRecordsSnapshotSync(validatedPetId);
}

export function createPetAllergyInAllergyStore(params: {
	input: CreatePetAllergyInput;
	recordedByName: string;
	markReviewedByVet: boolean;
}): {
	readonly snapshot: PetAllergyRecordsResponse;
	readonly created: PetAllergyDto;
} {
	const parsed = createPetAllergyInputSchema.parse(params.input);
	const existing = getOrInitializeScenario(parsed.petId);
	const todayIso = getTodayBangkokIsoDate();

	const created = petAllergySchema.parse({
		allergyId: nextAllergyId,
		allergyType: parsed.allergyType,
		allergenName: parsed.allergenName,
		productId: parsed.productId ?? null,
		relatedProductName: parsed.relatedProductName,
		reactionDescription: parsed.reactionDescription,
		severity: parsed.severity,
		dataSource: parsed.dataSource,
		verificationStatus: parsed.verificationStatus,
		identifiedDate: parsed.identifiedDate ?? todayIso,
		recordedByName: params.recordedByName,
		verifiedByName:
			parsed.verificationStatus === "CONFIRMED" ? params.recordedByName : null,
		verifiedAt: parsed.verificationStatus === "CONFIRMED" ? todayIso : null,
		refutedOrResolvedReason: null,
		encounterCode: parsed.encounterCode,
		notes: parsed.notes,
	});
	nextAllergyId += 1;

	const nextAllergies = [created, ...existing.allergies];
	const nextAllergyStatus = resolveAllergyAssessmentStatusFromList(
		nextAllergies,
		existing.allergyAssessmentStatus,
	);

	scenarioByPetId.set(parsed.petId, {
		...existing,
		allergyAssessmentStatus: nextAllergyStatus,
		lastReviewedAt: params.markReviewedByVet
			? todayIso
			: existing.lastReviewedAt,
		lastReviewedByName: params.markReviewedByVet
			? params.recordedByName
			: existing.lastReviewedByName,
		allergies: nextAllergies,
	});

	return {
		snapshot: getPetAllergyRecordsSnapshotSync(parsed.petId),
		created,
	};
}

export function updatePetAllergyStatusInAllergyStore(params: {
	input: UpdatePetAllergyStatusInput;
	verifiedByName: string;
}): {
	readonly snapshot: PetAllergyRecordsResponse;
	readonly updated: PetAllergyDto;
} {
	const parsed = updatePetAllergyStatusInputSchema.parse(params.input);
	const existing = getOrInitializeScenario(parsed.petId);
	const target = existing.allergies.find(
		(item) => item.allergyId === parsed.allergyId,
	);
	if (!target) {
		throw new Error("ไม่พบรายการประวัติการแพ้ที่ต้องการปรับสถานะ");
	}

	const todayIso = getTodayBangkokIsoDate();
	const updated = petAllergySchema.parse({
		...target,
		verificationStatus: parsed.verificationStatus,
		verifiedByName: params.verifiedByName,
		verifiedAt: todayIso,
		refutedOrResolvedReason:
			parsed.verificationStatus === "REFUTED" ||
			parsed.verificationStatus === "RESOLVED"
				? parsed.refutedOrResolvedReason
				: null,
	});

	const nextAllergies = existing.allergies.map((item) =>
		item.allergyId === parsed.allergyId ? updated : item,
	);
	const nextAllergyStatus = resolveAllergyAssessmentStatusFromList(
		nextAllergies,
		existing.allergyAssessmentStatus,
	);

	scenarioByPetId.set(parsed.petId, {
		...existing,
		allergyAssessmentStatus: nextAllergyStatus,
		lastReviewedAt: todayIso,
		lastReviewedByName: params.verifiedByName,
		allergies: nextAllergies,
	});

	return {
		snapshot: getPetAllergyRecordsSnapshotSync(parsed.petId),
		updated,
	};
}

export function createPetChronicConditionInAllergyStore(params: {
	input: CreatePetChronicConditionInput;
	recordedByName: string;
	markReviewedByVet: boolean;
}): {
	readonly snapshot: PetAllergyRecordsResponse;
	readonly created: PetChronicConditionDto;
} {
	const parsed = createPetChronicConditionInputSchema.parse(params.input);
	const existing = getOrInitializeScenario(parsed.petId);
	const todayIso = getTodayBangkokIsoDate();

	const created = petChronicConditionSchema.parse({
		conditionId: nextConditionId,
		conditionName: parsed.conditionName,
		severity: parsed.severity,
		conditionStatus: parsed.conditionStatus,
		dataSource: parsed.dataSource,
		diagnosedDate: parsed.diagnosedDate ?? todayIso,
		diagnosedByStaffId: parsed.diagnosedByStaffId ?? null,
		diagnosedByName: parsed.diagnosedByName,
		externalClinicName: parsed.externalClinicName,
		managementNotes: parsed.managementNotes,
		recordedByName: params.recordedByName,
		encounterCode: parsed.encounterCode,
		resolvedReason: null,
	});
	nextConditionId += 1;

	const nextConditions = [created, ...existing.chronicConditions];
	const nextConditionStatus = resolveConditionAssessmentStatusFromList(
		nextConditions,
		existing.conditionAssessmentStatus,
	);

	scenarioByPetId.set(parsed.petId, {
		...existing,
		conditionAssessmentStatus: nextConditionStatus,
		lastReviewedAt: params.markReviewedByVet
			? todayIso
			: existing.lastReviewedAt,
		lastReviewedByName: params.markReviewedByVet
			? params.recordedByName
			: existing.lastReviewedByName,
		chronicConditions: nextConditions,
	});

	return {
		snapshot: getPetAllergyRecordsSnapshotSync(parsed.petId),
		created,
	};
}

export function updatePetChronicConditionStatusInAllergyStore(params: {
	input: UpdatePetChronicConditionStatusInput;
	reviewedByName: string;
}): {
	readonly snapshot: PetAllergyRecordsResponse;
	readonly updated: PetChronicConditionDto;
} {
	const parsed = updatePetChronicConditionStatusInputSchema.parse(params.input);
	const existing = getOrInitializeScenario(parsed.petId);
	const target = existing.chronicConditions.find(
		(item) => item.conditionId === parsed.conditionId,
	);
	if (!target) {
		throw new Error("ไม่พบรายการโรคประจำตัวที่ต้องการปรับสถานะ");
	}

	const todayIso = getTodayBangkokIsoDate();
	const updated = petChronicConditionSchema.parse({
		...target,
		conditionStatus: parsed.conditionStatus,
		managementNotes: parsed.managementNotes ?? target.managementNotes,
		resolvedReason:
			parsed.conditionStatus === "RESOLVED" ? parsed.resolvedReason : null,
	});

	const nextConditions = existing.chronicConditions.map((item) =>
		item.conditionId === parsed.conditionId ? updated : item,
	);
	const nextConditionStatus = resolveConditionAssessmentStatusFromList(
		nextConditions,
		existing.conditionAssessmentStatus,
	);

	scenarioByPetId.set(parsed.petId, {
		...existing,
		conditionAssessmentStatus: nextConditionStatus,
		lastReviewedAt: todayIso,
		lastReviewedByName: params.reviewedByName,
		chronicConditions: nextConditions,
	});

	return {
		snapshot: getPetAllergyRecordsSnapshotSync(parsed.petId),
		updated,
	};
}

export function createPetMedicalAlertInAllergyStore(params: {
	input: CreatePetMedicalAlertInput;
	reviewedByName: string;
}): {
	readonly snapshot: PetAllergyRecordsResponse;
	readonly created: PetMedicalAlertDto;
} {
	const parsed = createPetMedicalAlertInputSchema.parse(params.input);
	const existing = getOrInitializeScenario(parsed.petId);
	const todayIso = getTodayBangkokIsoDate();

	const created = petMedicalAlertSchema.parse({
		alertId: nextAlertId,
		category: parsed.category,
		title: parsed.title,
		description: parsed.description,
		severity: parsed.severity,
		effectiveFrom: parsed.effectiveFrom,
		encounterCode: parsed.encounterCode,
		isActive: true,
		deactivatedAt: null,
		deactivatedByName: null,
		deactivationReason: null,
	});
	nextAlertId += 1;

	scenarioByPetId.set(parsed.petId, {
		...existing,
		lastReviewedAt: todayIso,
		lastReviewedByName: params.reviewedByName,
		medicalAlerts: [created, ...existing.medicalAlerts],
	});

	return {
		snapshot: getPetAllergyRecordsSnapshotSync(parsed.petId),
		created,
	};
}

export function deactivatePetMedicalAlertInAllergyStore(params: {
	input: DeactivatePetMedicalAlertInput;
	deactivatedByName: string;
}): {
	readonly snapshot: PetAllergyRecordsResponse;
	readonly updated: PetMedicalAlertDto;
} {
	const parsed = deactivatePetMedicalAlertInputSchema.parse(params.input);
	const existing = getOrInitializeScenario(parsed.petId);
	const target = existing.medicalAlerts.find(
		(item) => item.alertId === parsed.alertId,
	);
	if (!target) {
		throw new Error("ไม่พบข้อควรระวังทางการแพทย์ที่ต้องการปิดใช้งาน");
	}
	if (!target.isActive) {
		throw new Error("ข้อควรระวังทางการแพทย์นี้ถูกปิดใช้งานไปแล้ว");
	}

	const todayIso = getTodayBangkokIsoDate();
	const updated = petMedicalAlertSchema.parse({
		...target,
		isActive: false,
		deactivatedAt: todayIso,
		deactivatedByName: params.deactivatedByName,
		deactivationReason: parsed.deactivationReason,
	});

	scenarioByPetId.set(parsed.petId, {
		...existing,
		lastReviewedAt: todayIso,
		lastReviewedByName: params.deactivatedByName,
		medicalAlerts: existing.medicalAlerts.map((item) =>
			item.alertId === parsed.alertId ? updated : item,
		),
	});

	return {
		snapshot: getPetAllergyRecordsSnapshotSync(parsed.petId),
		updated,
	};
}

export function syncPetStatusInAllergyStore(
	petId: number,
	petStatus: PetStatusDto,
): PetAllergyRecordsResponse {
	const { petId: validatedPetId } = petIdParamSchema.parse({ petId });
	const existing = getOrInitializeScenario(validatedPetId);

	scenarioByPetId.set(validatedPetId, {
		...existing,
		petStatus: petStatus === "DECEASED" ? "DECEASED" : "ACTIVE",
	});

	return getPetAllergyRecordsSnapshotSync(validatedPetId);
}
