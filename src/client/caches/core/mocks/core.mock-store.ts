import type {
	CreateClinicClosureInput,
	UpdateClinicClosureInput,
	UpdateClinicClosureStatusInput,
} from "#/shared/schemas/core/core-inputs.schema";
import {
	createClinicClosureInputSchema,
	updateClinicClosureInputSchema,
	updateClinicClosureStatusInputSchema,
} from "#/shared/schemas/core/core-inputs.schema";
import type { ClinicClosureDto } from "#/shared/schemas/core/core-responses.schema";
import { clinicClosureSchema } from "#/shared/schemas/core/core-responses.schema";
import { buildSeedCoreClinicClosures } from "./core.mock-seed";

const MOCK_CLOSURE_SAVE_DELAY_MS = 250;

function normalizeNullableString(value: string | null): string | null {
	if (value === null) return null;
	const trimmed = value.trim();
	return trimmed.length > 0 ? trimmed : null;
}

interface CoreMockState {
	closures: ClinicClosureDto[];
	nextClosureId: number;
}

function createInitialCoreMockState(): CoreMockState {
	const initialClosures = [...buildSeedCoreClinicClosures()];
	return {
		closures: initialClosures.map((item) => ({
			...item,
			recurrenceRule: item.recurrenceRule ? { ...item.recurrenceRule } : null,
		})),
		nextClosureId: initialClosures.length + 10,
	};
}

let coreMockState: CoreMockState = createInitialCoreMockState();

export function getCoreClosuresSnapshot(): ClinicClosureDto[] {
	return coreMockState.closures.map((item) => ({
		...item,
		recurrenceRule: item.recurrenceRule ? { ...item.recurrenceRule } : null,
	}));
}

function resolveClosureInitialStatus(params: {
	startAt: string;
	endAt: string;
	isRecurring: boolean;
}): ClinicClosureDto["status"] {
	const nowMs = Date.now();
	const startMs = Date.parse(params.startAt);
	const endMs = Date.parse(params.endAt);
	if (startMs <= nowMs && nowMs < endMs) {
		return "ACTIVE";
	}
	if (!params.isRecurring && endMs <= nowMs) {
		return "COMPLETED";
	}
	return "SCHEDULED";
}

export async function createCoreClinicClosure(
	rawInput: CreateClinicClosureInput,
): Promise<ClinicClosureDto> {
	const parsed = createClinicClosureInputSchema.parse(rawInput);

	await new Promise((resolve) => {
		setTimeout(resolve, MOCK_CLOSURE_SAVE_DELAY_MS);
	});

	const created = clinicClosureSchema.parse({
		closureId: coreMockState.nextClosureId,
		closureType: parsed.closureType,
		closureName: parsed.closureName.trim(),
		closureReason: normalizeNullableString(parsed.closureReason),
		startAt: parsed.startAt,
		endAt: parsed.endAt,
		isRecurring: parsed.isRecurring,
		recurrenceRule: parsed.isRecurring ? parsed.recurrenceRule : null,
		status: resolveClosureInitialStatus({
			startAt: parsed.startAt,
			endAt: parsed.endAt,
			isRecurring: parsed.isRecurring,
		}),
	});

	coreMockState = {
		...coreMockState,
		closures: [created, ...coreMockState.closures],
		nextClosureId: coreMockState.nextClosureId + 1,
	};

	return {
		...created,
		recurrenceRule: created.recurrenceRule
			? { ...created.recurrenceRule }
			: null,
	};
}

export async function updateCoreClinicClosure(
	rawInput: UpdateClinicClosureInput,
): Promise<ClinicClosureDto> {
	const parsed = updateClinicClosureInputSchema.parse(rawInput);

	await new Promise((resolve) => {
		setTimeout(resolve, MOCK_CLOSURE_SAVE_DELAY_MS);
	});

	const existing = coreMockState.closures.find(
		(item) => item.closureId === parsed.closureId,
	);
	if (!existing) {
		throw new Error("ไม่พบรายการวันหยุดที่ต้องการแก้ไข");
	}
	if (existing.status === "CANCELLED") {
		throw new Error("ไม่สามารถแก้ไขวันหยุดที่ถูกยกเลิกไปแล้ว");
	}

	const updated = clinicClosureSchema.parse({
		...existing,
		closureType: parsed.closureType,
		closureName: parsed.closureName.trim(),
		closureReason: normalizeNullableString(parsed.closureReason),
		startAt: parsed.startAt,
		endAt: parsed.endAt,
		isRecurring: parsed.isRecurring,
		recurrenceRule: parsed.isRecurring ? parsed.recurrenceRule : null,
		status: resolveClosureInitialStatus({
			startAt: parsed.startAt,
			endAt: parsed.endAt,
			isRecurring: parsed.isRecurring,
		}),
	});

	coreMockState = {
		...coreMockState,
		closures: coreMockState.closures.map((item) =>
			item.closureId === updated.closureId ? updated : item,
		),
	};

	return {
		...updated,
		recurrenceRule: updated.recurrenceRule
			? { ...updated.recurrenceRule }
			: null,
	};
}

export async function updateCoreClinicClosureStatus(
	rawInput: UpdateClinicClosureStatusInput,
): Promise<ClinicClosureDto> {
	const parsed = updateClinicClosureStatusInputSchema.parse(rawInput);

	await new Promise((resolve) => {
		setTimeout(resolve, MOCK_CLOSURE_SAVE_DELAY_MS);
	});

	const existing = coreMockState.closures.find(
		(item) => item.closureId === parsed.closureId,
	);
	if (!existing) {
		throw new Error("ไม่พบรายการวันหยุดที่ต้องการปรับสถานะ");
	}

	const updated = clinicClosureSchema.parse({
		...existing,
		status: parsed.status,
	});

	coreMockState = {
		...coreMockState,
		closures: coreMockState.closures.map((item) =>
			item.closureId === updated.closureId ? updated : item,
		),
	};

	return {
		...updated,
		recurrenceRule: updated.recurrenceRule
			? { ...updated.recurrenceRule }
			: null,
	};
}

export async function getCoreClosures(): Promise<ClinicClosureDto[]> {
	return getCoreClosuresSnapshot();
}

export function resetCoreMockStore(): void {
	coreMockState = createInitialCoreMockState();
}
