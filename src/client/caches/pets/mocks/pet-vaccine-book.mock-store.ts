import { getPharmacyProductByIdSync } from "#/client/caches/pharmacy/mocks/pharmacy.mock-store";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type {
	PetStatusDto,
	PetVaccinePlanStatusDto,
	PetVaccineVerificationStatusDto,
} from "#/shared/schemas/pets/pet-enums.schema";
import type {
	AdministerPetVaccineInput,
	CreatePetVaccinePlanInput,
	ReportVaccineAdverseReactionInput,
	SkipPetVaccinePlanInput,
} from "#/shared/schemas/pets/pet-inputs.schema";
import {
	administerPetVaccineInputSchema,
	createPetVaccinePlanInputSchema,
	petIdParamSchema,
	reportVaccineAdverseReactionInputSchema,
	skipPetVaccinePlanInputSchema,
} from "#/shared/schemas/pets/pet-inputs.schema";
import type {
	PetVaccineBookResponse,
	PetVaccineHistoryDto,
	PetVaccinePlanDto,
	VaccineSafetyAlertDto,
} from "#/shared/schemas/pets/pet-responses.schema";
import {
	petVaccineBookResponseSchema,
	petVaccineHistorySchema,
	petVaccinePlanSchema,
	vaccineSafetyAlertSchema,
} from "#/shared/schemas/pets/pet-responses.schema";
import type { PetVaccineBookSeedScenario } from "./pet-vaccine-book.mock-seed";
import { SEED_VACCINE_BOOK_SCENARIOS_BY_PET_ID } from "./pet-vaccine-book.mock-seed";

interface PetVaccineBookStoreState {
	readonly petStatus: PetVaccineBookSeedScenario["petStatus"];
	readonly referenceDate: string;
	readonly safetyAlerts: readonly VaccineSafetyAlertDto[];
	readonly plans: readonly PetVaccinePlanDto[];
	readonly history: readonly PetVaccineHistoryDto[];
}

function createNeutralVaccineBookDefault(): PetVaccineBookStoreState {
	return {
		petStatus: "ACTIVE",
		referenceDate: getTodayBangkokIsoDate(),
		safetyAlerts: [],
		plans: [],
		history: [],
	};
}

const vaccineScenarioByPetId = new Map<number, PetVaccineBookStoreState>(
	Object.entries(SEED_VACCINE_BOOK_SCENARIOS_BY_PET_ID).map(
		([petId, scenario]) => [
			Number(petId),
			{
				...structuredClone(scenario),
				plans: scenario.plans.map((item) => petVaccinePlanSchema.parse(item)),
				history: scenario.history.map((item) =>
					petVaccineHistorySchema.parse(item),
				),
			},
		],
	),
);

let nextVaccineSafetyAlertId =
	Math.max(
		0,
		...Object.values(SEED_VACCINE_BOOK_SCENARIOS_BY_PET_ID).flatMap((s) =>
			s.safetyAlerts.map((item) => item.alertId),
		),
	) + 1;

let nextVaccinePlanId =
	Math.max(
		0,
		...Object.values(SEED_VACCINE_BOOK_SCENARIOS_BY_PET_ID).flatMap((s) =>
			s.plans.map((item) => item.planId),
		),
	) + 1;

let nextVaccineRecordId =
	Math.max(
		0,
		...Object.values(SEED_VACCINE_BOOK_SCENARIOS_BY_PET_ID).flatMap((s) =>
			s.history.map((item) => item.recordId),
		),
	) + 1;

function resolvePlanStatusFromDueDate(
	plannedDueDate: string,
	referenceDate: string,
): Extract<PetVaccinePlanStatusDto, "OVERDUE" | "DUE" | "PLANNED"> {
	if (plannedDueDate < referenceDate) return "OVERDUE";
	const dueMs = Date.parse(`${plannedDueDate}T00:00:00+07:00`);
	const refMs = Date.parse(`${referenceDate}T00:00:00+07:00`);
	const diffDays = Math.round((dueMs - refMs) / (1000 * 60 * 60 * 24));
	return diffDays <= 7 ? "DUE" : "PLANNED";
}

function resolveVerificationStatusFromSource(
	source: AdministerPetVaccineInput["source"],
): PetVaccineVerificationStatusDto {
	switch (source) {
		case "IN_CLINIC":
			return "VERIFIED_IN_CLINIC";
		case "EXTERNAL_CLINIC":
			return "DOCUMENT_VERIFIED";
		case "OWNER_REPORTED":
			return "UNVERIFIED_OWNER_REPORT";
	}
}

function getOrInitializeVaccineScenario(
	petId: number,
): PetVaccineBookStoreState {
	const existing = vaccineScenarioByPetId.get(petId);
	if (existing) {
		return existing;
	}
	const neutral = createNeutralVaccineBookDefault();
	vaccineScenarioByPetId.set(petId, neutral);
	return neutral;
}

export function getPetVaccineBookSnapshotSync(
	petId: number,
): PetVaccineBookResponse {
	const { petId: validatedPetId } = petIdParamSchema.parse({ petId });
	const scenario = getOrInitializeVaccineScenario(validatedPetId);

	const overduePlanCount = scenario.plans.filter(
		(plan) => plan.planStatus === "OVERDUE",
	).length;
	const duePlanCount = scenario.plans.filter(
		(plan) => plan.planStatus === "DUE",
	).length;
	const urgentPlanCount =
		scenario.petStatus === "DECEASED" ? 0 : overduePlanCount + duePlanCount;

	return petVaccineBookResponseSchema.parse({
		petId: validatedPetId,
		petStatus: scenario.petStatus,
		referenceDate: scenario.referenceDate,
		safetyAlerts: scenario.safetyAlerts,
		plans: scenario.plans,
		history: scenario.history,
		overduePlanCount,
		duePlanCount,
		urgentPlanCount,
		hasOverduePlan: scenario.petStatus !== "DECEASED" && overduePlanCount > 0,
	});
}

export async function getPetVaccineBookSnapshot(
	petId: number,
): Promise<PetVaccineBookResponse> {
	return getPetVaccineBookSnapshotSync(petId);
}

export function syncPetStatusInVaccineStore(
	petId: number,
	petStatus: PetStatusDto,
): PetVaccineBookResponse {
	const { petId: validatedPetId } = petIdParamSchema.parse({ petId });
	const existing = getOrInitializeVaccineScenario(validatedPetId);
	const nextStatus = petStatus === "DECEASED" ? "DECEASED" : "ACTIVE";

	const nextPlans =
		nextStatus === "DECEASED"
			? existing.plans.map((plan) =>
					plan.planStatus === "PLANNED" ||
					plan.planStatus === "DUE" ||
					plan.planStatus === "OVERDUE"
						? {
								...plan,
								planStatus: "CANCELLED" as const,
								skipOrCancelReason:
									plan.skipOrCancelReason ??
									"ยกเลิกแผนอัตโนมัติเนื่องจากสัตว์เลี้ยงเสียชีวิต",
							}
						: plan,
				)
			: existing.plans;

	vaccineScenarioByPetId.set(validatedPetId, {
		...existing,
		petStatus: nextStatus,
		plans: nextPlans,
	});

	return getPetVaccineBookSnapshotSync(validatedPetId);
}

export function createPetVaccinePlanInVaccineStore(params: {
	input: CreatePetVaccinePlanInput;
	plannedByName: string;
}): {
	readonly snapshot: PetVaccineBookResponse;
	readonly created: PetVaccinePlanDto;
} {
	const parsed = createPetVaccinePlanInputSchema.parse(params.input);
	const existing = getOrInitializeVaccineScenario(parsed.petId);
	const todayIso = getTodayBangkokIsoDate();
	const linkedProduct =
		parsed.productId !== null
			? getPharmacyProductByIdSync(parsed.productId)
			: null;

	const created = petVaccinePlanSchema.parse({
		planId: nextVaccinePlanId,
		category: parsed.category,
		itemName: parsed.itemName,
		doseSequence: parsed.doseSequence,
		targetDiseases: parsed.targetDiseases,
		plannedDueDate: parsed.plannedDueDate,
		earliestValidDate: parsed.earliestValidDate,
		latestValidDate: parsed.latestValidDate,
		planStatus: resolvePlanStatusFromDueDate(parsed.plannedDueDate, todayIso),
		plannedByName: params.plannedByName,
		skipOrCancelReason: null,
		fulfilledRecordId: null,
		productId: linkedProduct ? linkedProduct.productId : parsed.productId,
		productNameSnapshot: linkedProduct?.productName ?? null,
		linkedAppointment: null,
	});
	nextVaccinePlanId += 1;

	vaccineScenarioByPetId.set(parsed.petId, {
		...existing,
		referenceDate: todayIso,
		plans: [created, ...existing.plans],
	});

	return {
		snapshot: getPetVaccineBookSnapshotSync(parsed.petId),
		created,
	};
}

export function skipPetVaccinePlanInVaccineStore(params: {
	input: SkipPetVaccinePlanInput;
}): {
	readonly snapshot: PetVaccineBookResponse;
	readonly updated: PetVaccinePlanDto;
} {
	const parsed = skipPetVaccinePlanInputSchema.parse(params.input);
	const existing = getOrInitializeVaccineScenario(parsed.petId);
	const target = existing.plans.find((item) => item.planId === parsed.planId);
	if (!target) {
		throw new Error("ไม่พบแผนวัคซีนหรือโปรแกรมป้องกันโรคที่ต้องการข้ามรอบ");
	}
	if (
		target.planStatus === "COMPLETED" ||
		target.planStatus === "SKIPPED" ||
		target.planStatus === "CANCELLED"
	) {
		throw new Error("แผนวัคซีนรายการนี้ถูกปิดหรือข้ามรอบไปแล้ว");
	}

	const updated = petVaccinePlanSchema.parse({
		...target,
		planStatus: "SKIPPED",
		skipOrCancelReason: parsed.reason,
	});

	vaccineScenarioByPetId.set(parsed.petId, {
		...existing,
		referenceDate: getTodayBangkokIsoDate(),
		plans: existing.plans.map((item) =>
			item.planId === parsed.planId ? updated : item,
		),
	});

	return {
		snapshot: getPetVaccineBookSnapshotSync(parsed.petId),
		updated,
	};
}

export function administerVaccineInVaccineStore(params: {
	input: AdministerPetVaccineInput;
	encounterCode: string | null;
	administeredByName: string;
	responsibleVetName: string | null;
	serviceNameSnapshot: string | null;
	unitPriceSnapshot: number | null;
	administeredAtIso: string;
}): {
	readonly snapshot: PetVaccineBookResponse;
	readonly createdRecord: PetVaccineHistoryDto;
	readonly fulfilledPlan: PetVaccinePlanDto | null;
	readonly createdNextPlan: PetVaccinePlanDto | null;
} {
	const parsed = administerPetVaccineInputSchema.parse(params.input);
	const existing = getOrInitializeVaccineScenario(parsed.petId);
	const todayIso = getTodayBangkokIsoDate();

	let targetPlan: PetVaccinePlanDto | null = null;
	if (parsed.fulfilledPlanId !== null) {
		const foundPlan = existing.plans.find(
			(plan) => plan.planId === parsed.fulfilledPlanId,
		);
		if (!foundPlan) {
			throw new Error("ไม่พบแผนวัคซีนที่เลือกฉีดตามแผน");
		}
		if (
			foundPlan.planStatus === "COMPLETED" ||
			foundPlan.planStatus === "SKIPPED" ||
			foundPlan.planStatus === "CANCELLED"
		) {
			throw new Error("แผนวัคซีนนี้ถูกดำเนินการหรือยุติไปแล้ว");
		}
		targetPlan = foundPlan;
	}

	const verificationStatus = resolveVerificationStatusFromSource(parsed.source);
	const linkedProduct =
		parsed.source === "IN_CLINIC" && parsed.productId !== null
			? getPharmacyProductByIdSync(parsed.productId)
			: null;
	const createdRecord = petVaccineHistorySchema.parse({
		recordId: nextVaccineRecordId,
		category: parsed.category,
		itemName: parsed.itemName,
		vaccineCategory: parsed.vaccineCategory,
		targetDiseases: parsed.targetDiseases,
		administeredDate: parsed.administeredDate,
		administeredAt:
			parsed.source === "IN_CLINIC" ? params.administeredAtIso : null,
		source: parsed.source,
		verificationStatus,
		nextDueDate: parsed.nextDueDate,
		adverseReactionObserved: false,
		adverseReactionSummary: null,
		lotNumber: parsed.lotNumber,
		expiryDate: parsed.expiryDate,
		manufacturer: parsed.manufacturer,
		doseVolume: parsed.doseVolume,
		route: parsed.route,
		injectionSite: parsed.injectionSite,
		administeredByName:
			parsed.source === "IN_CLINIC" ? params.administeredByName : null,
		responsibleVetName:
			parsed.source === "IN_CLINIC" ? params.responsibleVetName : null,
		externalClinicName:
			parsed.source === "IN_CLINIC" ? null : parsed.externalClinicName,
		externalVetName:
			parsed.source === "IN_CLINIC" ? null : parsed.externalVetName,
		encounterCode: parsed.source === "IN_CLINIC" ? params.encounterCode : null,
		productId: parsed.source === "IN_CLINIC" ? parsed.productId : null,
		lotId: parsed.source === "IN_CLINIC" ? parsed.lotId : null,
		dispensingItemId: null,
		dispensingNumber: null,
		dispensedQty: null,
		dispensedUnit: null,
		serviceCatalogId:
			parsed.source === "IN_CLINIC" ? parsed.serviceCatalogId : null,
		serviceNameSnapshot:
			parsed.source === "IN_CLINIC" ? params.serviceNameSnapshot : null,
		unitPriceSnapshot:
			parsed.source === "IN_CLINIC" ? params.unitPriceSnapshot : null,
		notes: parsed.notes,
		attachments: [],
	});
	nextVaccineRecordId += 1;

	const fulfilledPlan = targetPlan
		? petVaccinePlanSchema.parse({
				...targetPlan,
				planStatus: "COMPLETED",
				fulfilledRecordId: createdRecord.recordId,
			})
		: null;

	const updatedPlans = fulfilledPlan
		? existing.plans.map((plan) =>
				plan.planId === fulfilledPlan.planId ? fulfilledPlan : plan,
			)
		: existing.plans;

	const createdNextPlan =
		parsed.createNextPlan && parsed.nextDueDate !== null
			? petVaccinePlanSchema.parse({
					planId: nextVaccinePlanId,
					category: parsed.category,
					itemName: parsed.itemName,
					doseSequence: parsed.nextPlanDoseSequence ?? "เข็มกระตุ้นถัดไป",
					targetDiseases: parsed.targetDiseases,
					plannedDueDate: parsed.nextDueDate,
					earliestValidDate: null,
					latestValidDate: null,
					planStatus: resolvePlanStatusFromDueDate(
						parsed.nextDueDate,
						todayIso,
					),
					plannedByName: params.responsibleVetName ?? params.administeredByName,
					skipOrCancelReason: null,
					fulfilledRecordId: null,
					productId: parsed.productId ?? targetPlan?.productId ?? null,
					productNameSnapshot:
						linkedProduct?.productName ??
						targetPlan?.productNameSnapshot ??
						null,
					linkedAppointment: null,
				})
			: null;

	if (createdNextPlan) {
		nextVaccinePlanId += 1;
	}

	const nextPlans = createdNextPlan
		? [createdNextPlan, ...updatedPlans]
		: updatedPlans;

	vaccineScenarioByPetId.set(parsed.petId, {
		...existing,
		referenceDate: todayIso,
		plans: nextPlans,
		history: [createdRecord, ...existing.history],
	});

	return {
		snapshot: getPetVaccineBookSnapshotSync(parsed.petId),
		createdRecord,
		fulfilledPlan,
		createdNextPlan,
	};
}

export function attachPharmacyDispenseToVaccineRecordInVaccineStore(params: {
	petId: number;
	recordId: number;
	dispensingItemId: number;
	dispensingNumber: string;
	dispensedQty: number;
	dispensedUnit: string;
}): PetVaccineHistoryDto {
	const existing = getOrInitializeVaccineScenario(params.petId);
	let updatedRecord: PetVaccineHistoryDto | null = null;
	const nextHistory = existing.history.map((item) => {
		if (item.recordId !== params.recordId) {
			return item;
		}
		updatedRecord = petVaccineHistorySchema.parse({
			...item,
			dispensingItemId: params.dispensingItemId,
			dispensingNumber: params.dispensingNumber,
			dispensedQty: params.dispensedQty,
			dispensedUnit: params.dispensedUnit,
		});
		return updatedRecord;
	});

	if (!updatedRecord) {
		throw new Error("ไม่พบรายการประวัติวัคซีนสำหรับแนบเลขที่ใบเบิกคลังยา");
	}

	vaccineScenarioByPetId.set(params.petId, {
		...existing,
		history: nextHistory,
	});
	return updatedRecord;
}

export function rollbackVaccineRecordCreationInVaccineStore(params: {
	petId: number;
	recordId: number;
	fulfilledPlanBackup: PetVaccinePlanDto | null;
	createdNextPlanId: number | null;
}): void {
	const existing = getOrInitializeVaccineScenario(params.petId);
	let nextPlans = existing.plans;
	if (params.createdNextPlanId !== null) {
		nextPlans = nextPlans.filter(
			(plan) => plan.planId !== params.createdNextPlanId,
		);
	}
	if (params.fulfilledPlanBackup !== null) {
		const backup = params.fulfilledPlanBackup;
		nextPlans = nextPlans.map((plan) =>
			plan.planId === backup.planId ? backup : plan,
		);
	}
	vaccineScenarioByPetId.set(params.petId, {
		...existing,
		plans: nextPlans,
		history: existing.history.filter(
			(item) => item.recordId !== params.recordId,
		),
	});
}

export function reportAdverseReactionInVaccineStore(params: {
	input: ReportVaccineAdverseReactionInput;
}): {
	readonly snapshot: PetVaccineBookResponse;
	readonly updatedRecord: PetVaccineHistoryDto;
} {
	const parsed = reportVaccineAdverseReactionInputSchema.parse(params.input);
	const existing = getOrInitializeVaccineScenario(parsed.petId);
	const target = existing.history.find(
		(item) => item.recordId === parsed.recordId,
	);
	if (!target) {
		throw new Error("ไม่พบประวัติวัคซีนที่ต้องการรายงานอาการไม่พึงประสงค์");
	}

	const summaryText = parsed.notes
		? `${parsed.reactionSummary} (${parsed.notes})`
		: parsed.reactionSummary;

	const updatedRecord = petVaccineHistorySchema.parse({
		...target,
		adverseReactionObserved: true,
		adverseReactionSummary: summaryText,
		notes: parsed.notes
			? target.notes
				? `${target.notes} | อาการหลังฉีด: ${parsed.notes}`
				: `อาการหลังฉีด: ${parsed.notes}`
			: target.notes,
	});

	const todayIso = getTodayBangkokIsoDate();
	const newSafetyAlert = vaccineSafetyAlertSchema.parse({
		alertId: nextVaccineSafetyAlertId,
		type: "ADVERSE_REACTION",
		vaccineName: target.itemName,
		reactionSummary: summaryText,
		severity: parsed.severity,
		verificationStatus: "CONFIRMED",
		recordedDate: todayIso,
	});
	nextVaccineSafetyAlertId += 1;

	vaccineScenarioByPetId.set(parsed.petId, {
		...existing,
		safetyAlerts: [newSafetyAlert, ...existing.safetyAlerts],
		history: existing.history.map((item) =>
			item.recordId === parsed.recordId ? updatedRecord : item,
		),
	});

	return {
		snapshot: getPetVaccineBookSnapshotSync(parsed.petId),
		updatedRecord,
	};
}
