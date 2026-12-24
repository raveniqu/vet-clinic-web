import { getEmployeeRosterSnapshotSync } from "#/client/caches/employees/mocks/employees.mock-store";
import type {
	CreateCostEstimateInput,
	EstimateListQueryInput,
	UpdateCostEstimateStatusInput,
} from "#/shared/schemas/estimates/estimate-inputs.schema";
import {
	createCostEstimateInputSchema,
	estimateListQueryInputSchema,
	updateCostEstimateStatusInputSchema,
} from "#/shared/schemas/estimates/estimate-inputs.schema";
import type {
	CostEstimateMutationResponse,
	CostEstimateRecordDto,
	EncounterEstimatesResponse,
	EstimateListResponse,
} from "#/shared/schemas/estimates/estimate-responses.schema";
import {
	costEstimateMutationResponseSchema,
	costEstimateRecordSchema,
	encounterEstimatesResponseSchema,
	estimateListResponseSchema,
} from "#/shared/schemas/estimates/estimate-responses.schema";
import { createInitialCostEstimatesSeed } from "./estimates.mock-seed";

interface EstimatesMockState {
	estimates: CostEstimateRecordDto[];
	nextEstimateId: number;
	nextEstimateItemId: number;
	nextEstimateSequenceNumber: number;
}

function getBangkokNowIso(): string {
	const parts = new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Bangkok",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
		hour12: false,
	}).formatToParts(new Date());
	const getPart = (type: Intl.DateTimeFormatPartTypes, fallback: string) =>
		parts.find((part) => part.type === type)?.value ?? fallback;
	const date = `${getPart("year", "2026")}-${getPart("month", "12")}-${getPart("day", "01")}`;
	const rawHour = getPart("hour", "09");
	const hour = rawHour === "24" ? "00" : rawHour;
	return `${date}T${hour}:${getPart("minute", "00")}:${getPart("second", "00")}+07:00`;
}

function roundBahtAmount(value: number): number {
	return Math.round(value * 100) / 100;
}

function createInitialState(): EstimatesMockState {
	const seed = createInitialCostEstimatesSeed();
	let maxEstimateId = 0;
	let maxItemId = 0;
	for (const est of seed) {
		maxEstimateId = Math.max(maxEstimateId, est.costEstimateId);
		for (const item of est.items) {
			maxItemId = Math.max(maxItemId, item.estimateItemId);
		}
	}

	return {
		estimates: seed.map((item) => structuredClone(item)),
		nextEstimateId: maxEstimateId + 1,
		nextEstimateItemId: maxItemId + 1,
		nextEstimateSequenceNumber: 100,
	};
}

let mockState: EstimatesMockState = createInitialState();

export function resetCostEstimatesMockStore(): void {
	mockState = createInitialState();
}

function resolveActorName(staffId: number): string {
	const roster = getEmployeeRosterSnapshotSync();
	return (
		roster.employees.find((emp) => emp.employeeId === staffId)?.fullName ??
		roster.employees[0]?.fullName ??
		"น.สพ. สมศักดิ์ ใจดี"
	);
}

function buildEstimateNumber(nowIso: string, sequenceNumber: number): string {
	const yearMonth = nowIso.slice(0, 7).replace("-", "");
	return `EST-${yearMonth}-OP${String(sequenceNumber).padStart(4, "0")}`;
}

export function getCostEstimatesByEncounterSync(
	encounterId: number,
): EncounterEstimatesResponse {
	const filtered = mockState.estimates
		.filter((item) => item.encounterId === encounterId)
		.sort((a, b) => b.costEstimateId - a.costEstimateId)
		.map((item) => structuredClone(item));

	return encounterEstimatesResponseSchema.parse({
		encounterId,
		estimates: filtered,
	});
}

export async function getCostEstimatesByEncounterInStore(
	encounterId: number,
): Promise<EncounterEstimatesResponse> {
	return getCostEstimatesByEncounterSync(encounterId);
}

export function getCostEstimateByIdSync(
	costEstimateId: number,
): CostEstimateRecordDto | null {
	const found = mockState.estimates.find(
		(item) => item.costEstimateId === costEstimateId,
	);
	return found ? structuredClone(found) : null;
}

export async function listCostEstimatesInStore(
	rawInput?: EstimateListQueryInput,
): Promise<EstimateListResponse> {
	const parsed = estimateListQueryInputSchema.parse(rawInput ?? {});
	const filtered = mockState.estimates.filter((item) => {
		if (parsed.encounterId && item.encounterId !== parsed.encounterId) {
			return false;
		}
		if (parsed.petId && item.petId !== parsed.petId) {
			return false;
		}
		if (parsed.ownerId && item.ownerId !== parsed.ownerId) {
			return false;
		}
		if (
			parsed.statuses &&
			parsed.statuses.length > 0 &&
			!parsed.statuses.includes(item.estimateStatus)
		) {
			return false;
		}
		return true;
	});

	const sorted = [...filtered].sort(
		(a, b) => b.costEstimateId - a.costEstimateId,
	);
	const totalItems = sorted.length;
	const totalPages = Math.ceil(totalItems / parsed.limit);
	const start = (parsed.page - 1) * parsed.limit;
	const data = sorted
		.slice(start, start + parsed.limit)
		.map((row) => structuredClone(row));

	return estimateListResponseSchema.parse({
		page: parsed.page,
		limit: parsed.limit,
		totalItems,
		totalPages,
		hasNext: parsed.page < totalPages,
		hasPrev: parsed.page > 1 && totalPages > 0,
		data,
	});
}

export async function createCostEstimateInStore(
	rawInput: CreateCostEstimateInput,
	partyContext: {
		readonly ownerName: string;
		readonly petName: string;
		readonly encounterNumber: string | null;
	},
): Promise<CostEstimateMutationResponse> {
	const parsed = createCostEstimateInputSchema.parse(rawInput);
	if (
		parsed.actorRole === "RECEPTIONIST" &&
		parsed.initialStatus === "ACCEPTED"
	) {
		throw new Error("เฉพาะสัตวแพทย์หรือผู้ช่วยสัตวแพทย์เท่านั้นที่ยืนยันสถานะใบประเมินได้");
	}
	if (
		parsed.actorRole === "VET_ASSISTANT" &&
		parsed.initialStatus === "ACCEPTED"
	) {
		throw new Error(
			"ผู้ช่วยสัตวแพทย์สามารถบันทึกเป็นฉบับร่างหรือเสนอเจ้าของได้ กรุณาให้สัตวแพทย์เป็นผู้ยืนยันการตกลง",
		);
	}

	const nowIso = getBangkokNowIso();
	const costEstimateId = mockState.nextEstimateId;
	mockState.nextEstimateId += 1;

	const estimateNumber = buildEstimateNumber(
		nowIso,
		mockState.nextEstimateSequenceNumber,
	);
	mockState.nextEstimateSequenceNumber += 1;

	const actorName = resolveActorName(parsed.actorStaffId);

	let estimatedMinTotal = 0;
	let estimatedMaxTotal = 0;

	const items = parsed.items.map((line) => {
		const estimateItemId = mockState.nextEstimateItemId;
		mockState.nextEstimateItemId += 1;
		estimatedMinTotal = roundBahtAmount(
			estimatedMinTotal + line.unitPriceMin * line.quantity,
		);
		estimatedMaxTotal = roundBahtAmount(
			estimatedMaxTotal + line.unitPriceMax * line.quantity,
		);
		return {
			estimateItemId,
			costEstimateId,
			itemSourceType: line.itemSourceType,
			serviceCatalogId: line.serviceCatalogId,
			productId: line.productId,
			itemNameSnapshot: line.itemNameSnapshot,
			quantity: line.quantity,
			unitPriceMin: roundBahtAmount(line.unitPriceMin),
			unitPriceMax: roundBahtAmount(line.unitPriceMax),
			createdAt: nowIso,
		};
	});

	const created = costEstimateRecordSchema.parse({
		costEstimateId,
		estimateNumber,
		encounterId: parsed.encounterId,
		encounterNumber: partyContext.encounterNumber,
		ownerId: parsed.ownerId,
		ownerName: partyContext.ownerName,
		petId: parsed.petId,
		petName: partyContext.petName,
		estimatedMinTotal,
		estimatedMaxTotal,
		validUntil: parsed.validUntil,
		estimateStatus: parsed.initialStatus,
		notes: parsed.notes?.trim() || null,
		createdAt: nowIso,
		updatedAt: nowIso,
		createdBy: parsed.actorStaffId,
		createdByName: actorName,
		updatedBy: parsed.actorStaffId,
		updatedByName: actorName,
		items,
	});

	mockState.estimates = [created, ...mockState.estimates];

	return costEstimateMutationResponseSchema.parse({
		estimate: structuredClone(created),
	});
}

export async function updateCostEstimateStatusInStore(
	rawInput: UpdateCostEstimateStatusInput,
): Promise<CostEstimateMutationResponse> {
	const parsed = updateCostEstimateStatusInputSchema.parse(rawInput);
	if (parsed.actorRole === "RECEPTIONIST") {
		throw new Error("บทบาทพนักงานต้อนรับไม่สามารถปรับสถานะใบประเมินทางคลินิกได้");
	}
	if (
		parsed.actorRole === "VET_ASSISTANT" &&
		(parsed.targetStatus === "ACCEPTED" || parsed.targetStatus === "DECLINED")
	) {
		throw new Error(
			"การบันทึกผลตัดสินใจของเจ้าของรับ/ปฏิเสธการรักษาสงวนสิทธิ์สำหรับสัตวแพทย์หรือเจ้าของคลินิก",
		);
	}

	const existing = mockState.estimates.find(
		(item) => item.costEstimateId === parsed.costEstimateId,
	);
	if (!existing) {
		throw new Error("ไม่พบใบประเมินค่ารักษาที่ต้องการปรับสถานะ");
	}
	if (existing.estimateStatus === "EXPIRED") {
		throw new Error("ใบประเมินที่หมดอายุแล้วไม่สามารถเปลี่ยนสถานะย้อนหลังได้");
	}

	const nowIso = getBangkokNowIso();
	const actorName = resolveActorName(parsed.actorStaffId);

	const updated = costEstimateRecordSchema.parse({
		...existing,
		estimateStatus: parsed.targetStatus,
		notes:
			parsed.notes !== undefined
				? parsed.notes?.trim() || null
				: existing.notes,
		updatedAt: nowIso,
		updatedBy: parsed.actorStaffId,
		updatedByName: actorName,
	});

	mockState.estimates = mockState.estimates.map((item) =>
		item.costEstimateId === parsed.costEstimateId ? updated : item,
	);

	return costEstimateMutationResponseSchema.parse({
		estimate: structuredClone(updated),
	});
}
