import { FolderOpenDot, FolderTree, HandCoins } from "lucide-react";
import { z } from "zod";
import type { AppStepConfig } from "#/client/shared/components/app-step-indicator";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import {
	SERVICE_BUFFER_MAX_MINUTES,
	SERVICE_DESCRIPTION_MAX_LENGTH,
	SERVICE_DISPLAY_ORDER_MAX,
	SERVICE_DURATION_MAX_MINUTES,
	SERVICE_DURATION_MIN_MINUTES,
	SERVICE_NAME_MAX_LENGTH,
	SERVICE_PRICE_REASON_MAX_LENGTH,
} from "#/shared/schemas/core/core-enums.schema";

export type ClinicServiceCreateFormValues = {
	serviceCategoryId: string;
	serviceName: string;
	description: string;
	defaultDurationMinutes: string;
	preBufferMinutes: string;
	postBufferMinutes: string;
	requiresAppointment: boolean;
	requiresVeterinarian: boolean;
	isTaxable: boolean;
	displayOrder: string;
	initialUnitPrice: string;
	effectiveFromDate: string;
	hasEffectiveEnd: boolean;
	effectiveToDate: string;
	initialPriceReason: string;
};

export function createInitialClinicServiceValues(
	preselectedCategoryId?: number,
): ClinicServiceCreateFormValues {
	return {
		serviceCategoryId:
			preselectedCategoryId && preselectedCategoryId > 0
				? String(preselectedCategoryId)
				: "",
		serviceName: "",
		description: "",
		defaultDurationMinutes: "30",
		preBufferMinutes: "0",
		postBufferMinutes: "0",
		requiresAppointment: true,
		requiresVeterinarian: true,
		isTaxable: false,
		displayOrder: "",
		initialUnitPrice: "",
		effectiveFromDate: getTodayBangkokIsoDate(),
		hasEffectiveEnd: false,
		effectiveToDate: "",
		initialPriceReason: "ราคามาตรฐานคลินิก",
	};
}

export const INITIAL_CLINIC_SERVICE_CREATE_VALUES: ClinicServiceCreateFormValues =
	createInitialClinicServiceValues();

export const CREATE_CLINIC_SERVICE_STEPS: readonly AppStepConfig<1 | 2 | 3>[] =
	[
		{
			step: 1,
			label: "กำหนดหมวดหมู่",
			shortLabel: "หมวดหมู่",
			description: "เลือกหมวดหมู่หรือสร้างหมวดย่อย",
			icon: FolderOpenDot,
		},
		{
			step: 2,
			label: "ข้อมูลบริการ",
			shortLabel: "บริการ",
			description: "ชื่อ ระยะเวลา และเงื่อนไขบริการ",
			icon: FolderTree,
		},
		{
			step: 3,
			label: "ตั้งค่าราคามาตรฐาน",
			shortLabel: "ราคา",
			description: "ราคากลางและวันเริ่มมีผล",
			icon: HandCoins,
		},
	];

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MONEY_DECIMAL_PATTERN = /^\d+(\.\d{1,2})?$/;

function parseStrictNonNegativeInt(raw: string): number | null {
	const trimmed = raw.trim();
	if (!/^\d+$/.test(trimmed)) return null;
	const parsed = Number(trimmed);
	return Number.isSafeInteger(parsed) ? parsed : null;
}

function validateStep1Rules(
	data: Pick<ClinicServiceCreateFormValues, "serviceCategoryId">,
	ctx: z.RefinementCtx,
): void {
	const parsedId = parseStrictNonNegativeInt(data.serviceCategoryId);
	if (parsedId === null || parsedId <= 0) {
		ctx.addIssue({
			code: "custom",
			message: "กรุณาเลือกหมวดหมู่บริการก่อนดำเนินการต่อ",
			path: ["serviceCategoryId"],
		});
	}
}

function validateStep2Rules(
	data: Pick<
		ClinicServiceCreateFormValues,
		| "serviceName"
		| "description"
		| "defaultDurationMinutes"
		| "preBufferMinutes"
		| "postBufferMinutes"
		| "displayOrder"
	>,
	ctx: z.RefinementCtx,
): void {
	const trimmedName = data.serviceName.trim();
	if (trimmedName.length === 0) {
		ctx.addIssue({
			code: "custom",
			message: "กรุณากรอกชื่อรายการบริการ",
			path: ["serviceName"],
		});
	} else if (trimmedName.length > SERVICE_NAME_MAX_LENGTH) {
		ctx.addIssue({
			code: "custom",
			message: `ชื่อรายการบริการต้องไม่เกิน ${SERVICE_NAME_MAX_LENGTH} ตัวอักษร`,
			path: ["serviceName"],
		});
	}

	if (data.description.trim().length > SERVICE_DESCRIPTION_MAX_LENGTH) {
		ctx.addIssue({
			code: "custom",
			message: `คำอธิบายบริการต้องไม่เกิน ${SERVICE_DESCRIPTION_MAX_LENGTH} ตัวอักษร`,
			path: ["description"],
		});
	}

	const duration = parseStrictNonNegativeInt(data.defaultDurationMinutes);
	if (
		duration === null ||
		duration < SERVICE_DURATION_MIN_MINUTES ||
		duration > SERVICE_DURATION_MAX_MINUTES
	) {
		ctx.addIssue({
			code: "custom",
			message: `ระยะเวลาบริการต้องอยู่ระหว่าง ${SERVICE_DURATION_MIN_MINUTES} ถึง ${SERVICE_DURATION_MAX_MINUTES} นาที`,
			path: ["defaultDurationMinutes"],
		});
	}

	const preBuffer = parseStrictNonNegativeInt(data.preBufferMinutes);
	if (preBuffer === null || preBuffer > SERVICE_BUFFER_MAX_MINUTES) {
		ctx.addIssue({
			code: "custom",
			message: `เวลาเตรียมก่อนเริ่มต้องอยู่ระหว่าง 0 ถึง ${SERVICE_BUFFER_MAX_MINUTES} นาที`,
			path: ["preBufferMinutes"],
		});
	}

	const postBuffer = parseStrictNonNegativeInt(data.postBufferMinutes);
	if (postBuffer === null || postBuffer > SERVICE_BUFFER_MAX_MINUTES) {
		ctx.addIssue({
			code: "custom",
			message: `เวลาเก็บหลังจบต้องอยู่ระหว่าง 0 ถึง ${SERVICE_BUFFER_MAX_MINUTES} นาที`,
			path: ["postBufferMinutes"],
		});
	}

	const trimmedOrder = data.displayOrder.trim();
	if (trimmedOrder.length > 0) {
		const order = parseStrictNonNegativeInt(trimmedOrder);
		if (order === null || order > SERVICE_DISPLAY_ORDER_MAX) {
			ctx.addIssue({
				code: "custom",
				message: `ลำดับแสดงผลต้องเป็นจำนวนเต็ม 0 ถึง ${SERVICE_DISPLAY_ORDER_MAX}`,
				path: ["displayOrder"],
			});
		}
	}
}

function validateStep3Rules(
	data: Pick<
		ClinicServiceCreateFormValues,
		| "initialUnitPrice"
		| "effectiveFromDate"
		| "hasEffectiveEnd"
		| "effectiveToDate"
		| "initialPriceReason"
	>,
	ctx: z.RefinementCtx,
): void {
	const trimmedPrice = data.initialUnitPrice.trim();
	if (trimmedPrice.length === 0) {
		ctx.addIssue({
			code: "custom",
			message: "กรุณาระบุราคามาตรฐาน (ใส่ 0 หากไม่มีค่าใช้จ่าย)",
			path: ["initialUnitPrice"],
		});
	} else if (!MONEY_DECIMAL_PATTERN.test(trimmedPrice)) {
		ctx.addIssue({
			code: "custom",
			message: "กรุณาระบุราคาเป็นตัวเลข (ทศนิยมไม่เกิน 2 ตำแหน่ง)",
			path: ["initialUnitPrice"],
		});
	} else {
		const parsed = Number(trimmedPrice);
		if (!Number.isFinite(parsed) || parsed < 0) {
			ctx.addIssue({
				code: "custom",
				message: "ราคาต้องไม่น้อยกว่า 0 บาท",
				path: ["initialUnitPrice"],
			});
		}
	}

	if (!ISO_DATE_PATTERN.test(data.effectiveFromDate.trim())) {
		ctx.addIssue({
			code: "custom",
			message: "กรุณาเลือกวันที่เริ่มมีผลให้ถูกต้อง",
			path: ["effectiveFromDate"],
		});
	}

	if (data.hasEffectiveEnd) {
		const trimmedEnd = data.effectiveToDate.trim();
		if (!ISO_DATE_PATTERN.test(trimmedEnd)) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณาเลือกวันที่สิ้นสุดราคา",
				path: ["effectiveToDate"],
			});
		} else if (trimmedEnd <= data.effectiveFromDate.trim()) {
			ctx.addIssue({
				code: "custom",
				message: "วันที่สิ้นสุดต้องอยู่หลังวันที่เริ่มมีผล",
				path: ["effectiveToDate"],
			});
		}
	}

	if (data.initialPriceReason.trim().length > SERVICE_PRICE_REASON_MAX_LENGTH) {
		ctx.addIssue({
			code: "custom",
			message: `เหตุผลในการตั้งราคาต้องไม่เกิน ${SERVICE_PRICE_REASON_MAX_LENGTH} ตัวอักษร`,
			path: ["initialPriceReason"],
		});
	}
}

const step1Shape = {
	serviceCategoryId: z.string(),
};

const step2Shape = {
	serviceName: z.string(),
	description: z.string(),
	defaultDurationMinutes: z.string(),
	preBufferMinutes: z.string(),
	postBufferMinutes: z.string(),
	requiresAppointment: z.boolean(),
	requiresVeterinarian: z.boolean(),
	isTaxable: z.boolean(),
	displayOrder: z.string(),
};

const step3Shape = {
	initialUnitPrice: z.string(),
	effectiveFromDate: z.string(),
	hasEffectiveEnd: z.boolean(),
	effectiveToDate: z.string(),
	initialPriceReason: z.string(),
};

export const clinicServiceStep1Schema = z
	.object(step1Shape)
	.superRefine(validateStep1Rules);

export const clinicServiceStep2Schema = z
	.object(step2Shape)
	.superRefine(validateStep2Rules);

export const clinicServiceStep3Schema = z
	.object(step3Shape)
	.superRefine(validateStep3Rules);

export const clinicServiceCreateFullSchema: z.ZodType<ClinicServiceCreateFormValues> =
	z
		.object({
			...step1Shape,
			...step2Shape,
			...step3Shape,
		})
		.superRefine((data, ctx) => {
			validateStep1Rules(data, ctx);
			validateStep2Rules(data, ctx);
			validateStep3Rules(data, ctx);
		});

export const clinicServiceDraftSchema: z.ZodType<ClinicServiceCreateFormValues> =
	z
		.object({
			...step1Shape,
			...step2Shape,
			...step3Shape,
		})
		.superRefine((data, ctx) => {
			validateStep1Rules(data, ctx);
			validateStep2Rules(data, ctx);
			if (data.initialUnitPrice.trim().length > 0) {
				validateStep3Rules(data, ctx);
			}
		});

export const CLINIC_SERVICE_STEP_SCHEMAS = {
	1: clinicServiceStep1Schema,
	2: clinicServiceStep2Schema,
	3: clinicServiceStep3Schema,
} as const;

const STEP_1_KEYS = new Set<string>(Object.keys(step1Shape));
const STEP_2_KEYS = new Set<string>(Object.keys(step2Shape));

export function resolveClinicServiceCreateFieldStep(
	fieldKey: string,
): 1 | 2 | 3 {
	if (STEP_1_KEYS.has(fieldKey)) return 1;
	if (STEP_2_KEYS.has(fieldKey)) return 2;
	return 3;
}
