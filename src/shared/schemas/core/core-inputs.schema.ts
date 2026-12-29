import { z } from "zod";
import {
	CLINIC_ADDRESS_LINE_MAX_LENGTH,
	CLINIC_ADDRESS_PART_MAX_LENGTH,
	CLINIC_BUSINESS_TIME_PATTERN,
	CLINIC_CLOSURE_NAME_MAX_LENGTH,
	CLINIC_CLOSURE_REASON_MAX_LENGTH,
	CLINIC_LICENSE_NUMBER_MAX_LENGTH,
	CLINIC_LINE_OA_ID_MAX_LENGTH,
	CLINIC_NAME_MAX_LENGTH,
	CLINIC_PHONE_NUMBER_MAX_LENGTH,
	CLINIC_PHONE_PATTERN,
	CLINIC_POSTAL_CODE_MAX_LENGTH,
	CLINIC_POSTAL_CODE_PATTERN,
	CLINIC_TAX_ID_MAX_LENGTH,
	CLINIC_TAX_ID_PATTERN,
	clinicClosureRecurrenceRuleSchema,
	clinicClosureStatusSchema,
	clinicClosureTypeSchema,
	hasAtMostTwoDecimals,
	SERVICE_BUFFER_MAX_MINUTES,
	SERVICE_CATEGORY_NAME_MAX_LENGTH,
	SERVICE_DESCRIPTION_MAX_LENGTH,
	SERVICE_DURATION_MAX_MINUTES,
	SERVICE_DURATION_MIN_MINUTES,
	SERVICE_NAME_MAX_LENGTH,
	SERVICE_PRICE_MAX_AMOUNT,
	SERVICE_PRICE_REASON_MAX_LENGTH,
	SERVICE_REORDER_MAX_ITEMS,
	serviceCatalogStatusSchema,
	servicePriceEditableStatusSchema,
	servicePriceLifecycleStatusSchema,
	servicePriceStatusSchema,
} from "./core-enums.schema";

function hasValidEffectiveRange(
	effectiveFrom: string | undefined,
	effectiveTo: string | null | undefined,
): boolean {
	if (!effectiveFrom || !effectiveTo) return true;
	return Date.parse(effectiveTo) > Date.parse(effectiveFrom);
}

export const updateClinicProfileInputSchema = z
	.object({
		clinicProfileId: z.int().positive("รหัสโปรไฟล์คลินิกไม่ถูกต้อง"),
		clinicName: z
			.string()
			.trim()
			.min(1, "กรุณากรอกชื่อคลินิก")
			.max(
				CLINIC_NAME_MAX_LENGTH,
				`ชื่อคลินิกต้องไม่เกิน ${CLINIC_NAME_MAX_LENGTH} ตัวอักษร`,
			),
		licenseNumber: z
			.string()
			.trim()
			.max(
				CLINIC_LICENSE_NUMBER_MAX_LENGTH,
				`เลขที่ใบอนุญาตต้องไม่เกิน ${CLINIC_LICENSE_NUMBER_MAX_LENGTH} ตัวอักษร`,
			)
			.nullable(),
		taxId: z
			.string()
			.trim()
			.max(
				CLINIC_TAX_ID_MAX_LENGTH,
				`เลขประจำตัวผู้เสียภาษีต้องไม่เกิน ${CLINIC_TAX_ID_MAX_LENGTH} ตัวอักษร`,
			)
			.refine(
				(value) => value.length === 0 || CLINIC_TAX_ID_PATTERN.test(value),
				"กรุณากรอกเลขประจำตัวผู้เสียภาษี 13 หลักให้ครบถ้วน",
			)
			.nullable(),
		isVatRegistered: z.boolean(),
		defaultVatRate: z
			.number()
			.finite("กรุณากรอกอัตราภาษีเป็นตัวเลขที่ถูกต้อง")
			.min(0, "อัตราภาษีเริ่มต้นต้องไม่น้อยกว่า 0%")
			.max(100, "อัตราภาษีเริ่มต้นต้องไม่เกิน 100%")
			.refine(hasAtMostTwoDecimals, "อัตราภาษีเริ่มต้นรองรับทศนิยมไม่เกิน 2 ตำแหน่ง")
			.nullable(),
		phoneNumber: z
			.string()
			.trim()
			.max(
				CLINIC_PHONE_NUMBER_MAX_LENGTH,
				`หมายเลขโทรศัพท์ต้องไม่เกิน ${CLINIC_PHONE_NUMBER_MAX_LENGTH} ตัวอักษร`,
			)
			.refine(
				(value) => value.length === 0 || CLINIC_PHONE_PATTERN.test(value),
				"กรุณากรอกหมายเลขโทรศัพท์ 9-10 หลักให้ถูกต้อง",
			)
			.nullable(),
		lineOaId: z
			.string()
			.trim()
			.max(
				CLINIC_LINE_OA_ID_MAX_LENGTH,
				`LINE OA ID ต้องไม่เกิน ${CLINIC_LINE_OA_ID_MAX_LENGTH} ตัวอักษร`,
			)
			.nullable(),
		addressLine: z
			.string()
			.trim()
			.max(
				CLINIC_ADDRESS_LINE_MAX_LENGTH,
				`ที่อยู่ต้องไม่เกิน ${CLINIC_ADDRESS_LINE_MAX_LENGTH} ตัวอักษร`,
			)
			.nullable(),
		subdistrict: z
			.string()
			.trim()
			.max(
				CLINIC_ADDRESS_PART_MAX_LENGTH,
				`ตำบล / แขวงต้องไม่เกิน ${CLINIC_ADDRESS_PART_MAX_LENGTH} ตัวอักษร`,
			)
			.nullable(),
		district: z
			.string()
			.trim()
			.max(
				CLINIC_ADDRESS_PART_MAX_LENGTH,
				`อำเภอ / เขตต้องไม่เกิน ${CLINIC_ADDRESS_PART_MAX_LENGTH} ตัวอักษร`,
			)
			.nullable(),
		province: z
			.string()
			.trim()
			.max(
				CLINIC_ADDRESS_PART_MAX_LENGTH,
				`จังหวัดต้องไม่เกิน ${CLINIC_ADDRESS_PART_MAX_LENGTH} ตัวอักษร`,
			)
			.nullable(),
		postalCode: z
			.string()
			.trim()
			.max(
				CLINIC_POSTAL_CODE_MAX_LENGTH,
				`รหัสไปรษณีย์ต้องไม่เกิน ${CLINIC_POSTAL_CODE_MAX_LENGTH} ตัวอักษร`,
			)
			.refine(
				(value) => value.length === 0 || CLINIC_POSTAL_CODE_PATTERN.test(value),
				"รหัสไปรษณีย์ต้องเป็นตัวเลข 5 หลัก",
			)
			.nullable(),
	})
	.superRefine((value, ctx) => {
		if (value.isVatRegistered && value.defaultVatRate === null) {
			ctx.addIssue({
				code: "custom",
				message: "กรุณากรอกอัตราภาษีเริ่มต้น (%)",
				path: ["defaultVatRate"],
			});
		}
	});
export type UpdateClinicProfileInput = z.infer<
	typeof updateClinicProfileInputSchema
>;

export const listServiceCategoriesQueryInputSchema = z.object({
	isActive: z.boolean().optional(),
});
export type ListServiceCategoriesQueryInput = z.infer<
	typeof listServiceCategoriesQueryInputSchema
>;

export const createServiceCategoryInputSchema = z.object({
	categoryName: z
		.string()
		.trim()
		.min(1, "กรุณาระบุชื่อหมวดบริการ")
		.max(
			SERVICE_CATEGORY_NAME_MAX_LENGTH,
			`ชื่อหมวดบริการต้องไม่เกิน ${SERVICE_CATEGORY_NAME_MAX_LENGTH} ตัวอักษร`,
		),
	description: z
		.string()
		.trim()
		.max(
			SERVICE_DESCRIPTION_MAX_LENGTH,
			`คำอธิบายต้องไม่เกิน ${SERVICE_DESCRIPTION_MAX_LENGTH} ตัวอักษร`,
		)
		.nullable()
		.optional(),
	parentCategoryId: z.int().positive("กรุณาเลือกหมวดหมู่หลักสำหรับแสดงสีบนปฏิทิน"),
	isActive: z.boolean().optional(),
});
export type CreateServiceCategoryInput = z.infer<
	typeof createServiceCategoryInputSchema
>;

export const updateServiceCategoryInputSchema = z
	.object({
		serviceCategoryId: z.int().positive(),
		categoryName: z
			.string()
			.trim()
			.min(1, "กรุณาระบุชื่อหมวดบริการ")
			.max(
				SERVICE_CATEGORY_NAME_MAX_LENGTH,
				`ชื่อหมวดบริการต้องไม่เกิน ${SERVICE_CATEGORY_NAME_MAX_LENGTH} ตัวอักษร`,
			),
		description: z
			.string()
			.trim()
			.max(
				SERVICE_DESCRIPTION_MAX_LENGTH,
				`คำอธิบายต้องไม่เกิน ${SERVICE_DESCRIPTION_MAX_LENGTH} ตัวอักษร`,
			)
			.nullable(),
		parentCategoryId: z.int().positive().nullable(),
		isActive: z.boolean(),
	})
	.refine((value) => value.parentCategoryId !== value.serviceCategoryId, {
		message: "หมวดหมู่ไม่สามารถสังกัดภายใต้ตนเองได้",
		path: ["parentCategoryId"],
	});
export type UpdateServiceCategoryInput = z.infer<
	typeof updateServiceCategoryInputSchema
>;

export const reorderServiceCategoriesInputSchema = z.object({
	parentCategoryId: z.int().positive().nullable(),
	sortedIds: z
		.array(z.int().positive())
		.min(1, "ต้องมีหมวดหมู่อย่างน้อย 1 รายการเพื่อจัดลำดับ")
		.max(
			SERVICE_REORDER_MAX_ITEMS,
			`จัดลำดับหมวดหมู่ได้ไม่เกิน ${SERVICE_REORDER_MAX_ITEMS} รายการต่อครั้ง`,
		)
		.refine(
			(ids) => new Set(ids).size === ids.length,
			"พบหมวดหมู่ซ้ำในรายการจัดลำดับ",
		),
});
export type ReorderServiceCategoriesInput = z.infer<
	typeof reorderServiceCategoriesInputSchema
>;

export const listServiceCatalogsQueryInputSchema = z.object({
	categoryId: z.int().positive().optional(),
	status: serviceCatalogStatusSchema.optional(),
});
export type ListServiceCatalogsQueryInput = z.infer<
	typeof listServiceCatalogsQueryInputSchema
>;

export const getServiceCatalogByIdInputSchema = z.object({
	serviceCatalogId: z.int().positive(),
});
export type GetServiceCatalogByIdInput = z.infer<
	typeof getServiceCatalogByIdInputSchema
>;

export const createInitialServicePriceInputSchema = z
	.object({
		unitPrice: z
			.number()
			.finite("กรุณาระบุราคาเป็นตัวเลขที่ถูกต้อง")
			.min(0, "ราคาต้องไม่น้อยกว่า 0 บาท")
			.max(SERVICE_PRICE_MAX_AMOUNT, "ราคาสูงเกินขีดจำกัดที่ระบบรองรับ")
			.refine(hasAtMostTwoDecimals, "ราคารองรับทศนิยมไม่เกิน 2 ตำแหน่ง"),
		priceReason: z
			.string()
			.trim()
			.max(
				SERVICE_PRICE_REASON_MAX_LENGTH,
				`เหตุผลในการตั้งราคาต้องไม่เกิน ${SERVICE_PRICE_REASON_MAX_LENGTH} ตัวอักษร`,
			)
			.nullable()
			.optional(),
		effectiveFrom: z.iso.datetime({ offset: true }),
		effectiveTo: z.iso.datetime({ offset: true }).nullable(),
		status: servicePriceEditableStatusSchema,
	})
	.refine(
		(value) => hasValidEffectiveRange(value.effectiveFrom, value.effectiveTo),
		{
			message: "วันที่สิ้นสุดราคาต้องมากกว่าวันที่เริ่มต้นมีผล",
			path: ["effectiveTo"],
		},
	);
export type CreateInitialServicePriceInput = z.infer<
	typeof createInitialServicePriceInputSchema
>;

export const createServiceCatalogInputSchema = z.object({
	serviceName: z
		.string()
		.trim()
		.min(1, "กรุณาระบุชื่อรายการบริการ")
		.max(
			SERVICE_NAME_MAX_LENGTH,
			`ชื่อรายการบริการต้องไม่เกิน ${SERVICE_NAME_MAX_LENGTH} ตัวอักษร`,
		),
	serviceCategoryId: z.int().positive("กรุณาเลือกหมวดบริการ"),
	description: z
		.string()
		.trim()
		.max(
			SERVICE_DESCRIPTION_MAX_LENGTH,
			`คำอธิบายต้องไม่เกิน ${SERVICE_DESCRIPTION_MAX_LENGTH} ตัวอักษร`,
		)
		.nullable()
		.optional(),
	defaultDurationMinutes: z
		.int()
		.min(
			SERVICE_DURATION_MIN_MINUTES,
			`ระยะเวลาต้องไม่น้อยกว่า ${SERVICE_DURATION_MIN_MINUTES} นาที`,
		)
		.max(
			SERVICE_DURATION_MAX_MINUTES,
			`ระยะเวลาต้องไม่เกิน ${SERVICE_DURATION_MAX_MINUTES} นาที`,
		),
	preBufferMinutes: z.int().min(0).max(SERVICE_BUFFER_MAX_MINUTES).default(0),
	postBufferMinutes: z.int().min(0).max(SERVICE_BUFFER_MAX_MINUTES).default(0),
	requiresAppointment: z.boolean().default(false),
	requiresVeterinarian: z.boolean().default(false),
	isTaxable: z.boolean().default(false),
	status: serviceCatalogStatusSchema.default("ACTIVE"),
	initialPrice: createInitialServicePriceInputSchema,
});
export type CreateServiceCatalogInput = z.infer<
	typeof createServiceCatalogInputSchema
>;

export const updateServiceCatalogInputSchema = z.object({
	serviceCatalogId: z.int().positive(),
	serviceName: z
		.string()
		.trim()
		.min(1, "กรุณาระบุชื่อรายการบริการ")
		.max(
			SERVICE_NAME_MAX_LENGTH,
			`ชื่อรายการบริการต้องไม่เกิน ${SERVICE_NAME_MAX_LENGTH} ตัวอักษร`,
		),
	serviceCategoryId: z.int().positive("กรุณาเลือกหมวดบริการ"),
	description: z
		.string()
		.trim()
		.max(
			SERVICE_DESCRIPTION_MAX_LENGTH,
			`คำอธิบายต้องไม่เกิน ${SERVICE_DESCRIPTION_MAX_LENGTH} ตัวอักษร`,
		)
		.nullable(),
	defaultDurationMinutes: z
		.int()
		.min(
			SERVICE_DURATION_MIN_MINUTES,
			`ระยะเวลาต้องไม่น้อยกว่า ${SERVICE_DURATION_MIN_MINUTES} นาที`,
		)
		.max(
			SERVICE_DURATION_MAX_MINUTES,
			`ระยะเวลาต้องไม่เกิน ${SERVICE_DURATION_MAX_MINUTES} นาที`,
		),
	preBufferMinutes: z.int().min(0).max(SERVICE_BUFFER_MAX_MINUTES),
	postBufferMinutes: z.int().min(0).max(SERVICE_BUFFER_MAX_MINUTES),
	requiresAppointment: z.boolean(),
	requiresVeterinarian: z.boolean(),
	isTaxable: z.boolean(),
	status: serviceCatalogStatusSchema,
});
export type UpdateServiceCatalogInput = z.infer<
	typeof updateServiceCatalogInputSchema
>;

export const listServicePricesQueryInputSchema = z.object({
	serviceCatalogId: z.int().positive().optional(),
	status: servicePriceStatusSchema.optional(),
});
export type ListServicePricesQueryInput = z.infer<
	typeof listServicePricesQueryInputSchema
>;

export const createServicePriceInputSchema = z
	.object({
		serviceCatalogId: z.int().positive(),
		unitPrice: z
			.number()
			.finite("กรุณาระบุราคาเป็นตัวเลขที่ถูกต้อง")
			.min(0, "ราคาต้องไม่น้อยกว่า 0 บาท")
			.max(SERVICE_PRICE_MAX_AMOUNT, "ราคาสูงเกินขีดจำกัดที่ระบบรองรับ")
			.refine(hasAtMostTwoDecimals, "ราคารองรับทศนิยมไม่เกิน 2 ตำแหน่ง"),
		effectiveFrom: z.iso.datetime({ offset: true }),
		effectiveTo: z.iso.datetime({ offset: true }).nullable(),
		status: servicePriceEditableStatusSchema,
		priceReason: z
			.string()
			.trim()
			.max(
				SERVICE_PRICE_REASON_MAX_LENGTH,
				`เหตุผลในการตั้งราคาต้องไม่เกิน ${SERVICE_PRICE_REASON_MAX_LENGTH} ตัวอักษร`,
			)
			.nullable(),
		autoCloseActiveOverlap: z.boolean().default(true),
	})
	.refine(
		(value) => hasValidEffectiveRange(value.effectiveFrom, value.effectiveTo),
		{
			message: "วันที่สิ้นสุดราคาต้องมากกว่าวันที่เริ่มต้นมีผล",
			path: ["effectiveTo"],
		},
	);
export type CreateServicePriceInput = z.infer<
	typeof createServicePriceInputSchema
>;

export const updateServicePriceInputSchema = z
	.object({
		servicePriceId: z.int().positive(),
		unitPrice: z
			.number()
			.finite("กรุณาระบุราคาเป็นตัวเลขที่ถูกต้อง")
			.min(0, "ราคาต้องไม่น้อยกว่า 0 บาท")
			.max(SERVICE_PRICE_MAX_AMOUNT, "ราคาสูงเกินขีดจำกัดที่ระบบรองรับ")
			.refine(hasAtMostTwoDecimals, "ราคารองรับทศนิยมไม่เกิน 2 ตำแหน่ง"),
		effectiveFrom: z.iso.datetime({ offset: true }),
		effectiveTo: z.iso.datetime({ offset: true }).nullable(),
		priceReason: z
			.string()
			.trim()
			.max(
				SERVICE_PRICE_REASON_MAX_LENGTH,
				`เหตุผลในการตั้งราคาต้องไม่เกิน ${SERVICE_PRICE_REASON_MAX_LENGTH} ตัวอักษร`,
			)
			.nullable(),
	})
	.refine(
		(value) => hasValidEffectiveRange(value.effectiveFrom, value.effectiveTo),
		{
			message: "วันที่สิ้นสุดราคาต้องมากกว่าวันที่เริ่มต้นมีผล",
			path: ["effectiveTo"],
		},
	);
export type UpdateServicePriceInput = z.infer<
	typeof updateServicePriceInputSchema
>;

export const updateServicePriceStatusInputSchema = z.object({
	servicePriceId: z.int().positive(),
	status: servicePriceLifecycleStatusSchema,
	autoCloseActiveOverlap: z.boolean().default(true),
});
export type UpdateServicePriceStatusInput = z.infer<
	typeof updateServicePriceStatusInputSchema
>;

export const updateClinicBusinessHourItemSchema = z
	.object({
		businessHourId: z.int().positive("รหัสเวลาทำการไม่ถูกต้อง"),
		openTime: z
			.string()
			.regex(CLINIC_BUSINESS_TIME_PATTERN, "กรุณาเลือกเวลาเปิดให้ถูกต้อง"),
		closeTime: z
			.string()
			.regex(CLINIC_BUSINESS_TIME_PATTERN, "กรุณาเลือกเวลาปิดให้ถูกต้อง"),
		isOpen: z.boolean(),
	})
	.refine((value) => value.closeTime > value.openTime, {
		message: "เวลาปิดต้องมากกว่าเวลาเปิดทำการ",
		path: ["closeTime"],
	});
export type UpdateClinicBusinessHourItemInput = z.infer<
	typeof updateClinicBusinessHourItemSchema
>;

export const updateClinicBusinessHoursInputSchema = z.object({
	businessHours: z
		.array(updateClinicBusinessHourItemSchema)
		.min(1, "กรุณาระบุเวลาทำการอย่างน้อย 1 วัน")
		.max(7, "สามารถอัปเดตเวลาทำการได้ไม่เกิน 7 วันต่อครั้ง")
		.refine(
			(items) =>
				new Set(items.map((item) => item.businessHourId)).size === items.length,
			"พบรายการเวลาทำการซ้ำกันในคำขอเดียว",
		),
});
export type UpdateClinicBusinessHoursInput = z.infer<
	typeof updateClinicBusinessHoursInputSchema
>;

const clinicClosureBaseShape = {
	closureType: clinicClosureTypeSchema,
	closureName: z
		.string()
		.trim()
		.min(1, "กรุณาระบุชื่อวันหยุด")
		.max(
			CLINIC_CLOSURE_NAME_MAX_LENGTH,
			`ชื่อวันหยุดต้องไม่เกิน ${CLINIC_CLOSURE_NAME_MAX_LENGTH} ตัวอักษร`,
		),
	closureReason: z
		.string()
		.trim()
		.max(
			CLINIC_CLOSURE_REASON_MAX_LENGTH,
			`หมายเหตุต้องไม่เกิน ${CLINIC_CLOSURE_REASON_MAX_LENGTH} ตัวอักษร`,
		)
		.nullable(),
	startAt: z.iso.datetime({ offset: true }),
	endAt: z.iso.datetime({ offset: true }),
	isRecurring: z.boolean(),
	recurrenceRule: clinicClosureRecurrenceRuleSchema.nullable(),
};

function validateClinicClosureTimeAndRecurrence(
	value: {
		startAt: string;
		endAt: string;
		isRecurring: boolean;
		recurrenceRule: z.infer<typeof clinicClosureRecurrenceRuleSchema> | null;
	},
	ctx: z.RefinementCtx,
): void {
	if (Date.parse(value.endAt) <= Date.parse(value.startAt)) {
		ctx.addIssue({
			code: "custom",
			message: "วันและเวลาสิ้นสุดต้องมากกว่าวันและเวลาเริ่มต้น",
			path: ["endAt"],
		});
	}
	if (value.isRecurring && value.recurrenceRule === null) {
		ctx.addIssue({
			code: "custom",
			message: "กรุณากำหนดรูปแบบการทำซ้ำสำหรับวันหยุดประจำ",
			path: ["recurrenceRule"],
		});
	}
}

export const createClinicClosureInputSchema = z
	.object(clinicClosureBaseShape)
	.superRefine(validateClinicClosureTimeAndRecurrence);
export type CreateClinicClosureInput = z.infer<
	typeof createClinicClosureInputSchema
>;

export const updateClinicClosureInputSchema = z
	.object({
		closureId: z.int().positive(),
		...clinicClosureBaseShape,
	})
	.superRefine(validateClinicClosureTimeAndRecurrence);
export type UpdateClinicClosureInput = z.infer<
	typeof updateClinicClosureInputSchema
>;

export const updateClinicClosureStatusInputSchema = z.object({
	closureId: z.int().positive(),
	status: clinicClosureStatusSchema,
});
export type UpdateClinicClosureStatusInput = z.infer<
	typeof updateClinicClosureStatusInputSchema
>;

export const geoDistrictsQueryInputSchema = z.object({
	provinceName: z.string().trim().max(150).optional(),
	searchQuery: z.string().trim().max(150).optional(),
});
export type GeoDistrictsQueryInput = z.infer<
	typeof geoDistrictsQueryInputSchema
>;

export const geoSubdistrictsQueryInputSchema = z.object({
	provinceName: z.string().trim().max(150).default(""),
	districtName: z.string().trim().max(150).default(""),
	searchQuery: z.string().trim().max(150).optional(),
});
export type GeoSubdistrictsQueryInput = z.infer<
	typeof geoSubdistrictsQueryInputSchema
>;

export const geoAddressSearchInputSchema = z.object({
	query: z.string().trim().min(2).max(150),
	limit: z.int().min(1).max(30).default(8),
});
export type GeoAddressSearchInput = z.infer<typeof geoAddressSearchInputSchema>;

export const geoPostalLookupInputSchema = z.object({
	postalCode: z
		.string()
		.trim()
		.regex(/^\d{5}$/),
});
export type GeoPostalLookupInput = z.infer<typeof geoPostalLookupInputSchema>;
