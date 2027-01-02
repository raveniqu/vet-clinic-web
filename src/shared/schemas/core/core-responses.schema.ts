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
	CLINIC_PHONE_PATTERN,
	CLINIC_POSTAL_CODE_PATTERN,
	CLINIC_TAX_ID_PATTERN,
	clinicClosureRecurrenceRuleSchema,
	clinicClosureStatusSchema,
	clinicClosureTypeSchema,
	hasAtMostTwoDecimals,
	SERVICE_CATEGORY_NAME_MAX_LENGTH,
	SERVICE_DESCRIPTION_MAX_LENGTH,
	SERVICE_DISPLAY_ORDER_MAX,
	SERVICE_NAME_MAX_LENGTH,
	SERVICE_PRICE_MAX_AMOUNT,
	SERVICE_PRICE_REASON_MAX_LENGTH,
	serviceCatalogStatusSchema,
	servicePriceStatusSchema,
	standardServiceCategoryCodeSchema,
} from "./core-enums.schema";

export const clinicProfileSchema = z.object({
	clinicProfileId: z.int().positive(),
	clinicName: z.string().trim().min(1).max(CLINIC_NAME_MAX_LENGTH),
	licenseNumber: z
		.string()
		.trim()
		.max(CLINIC_LICENSE_NUMBER_MAX_LENGTH)
		.nullable(),
	taxId: z.string().regex(CLINIC_TAX_ID_PATTERN).nullable(),
	isVatRegistered: z.boolean(),
	defaultVatRate: z
		.number()
		.finite()
		.min(0)
		.max(100)
		.refine(hasAtMostTwoDecimals, "อัตราภาษีเริ่มต้นรองรับทศนิยมไม่เกิน 2 ตำแหน่ง"),
	phoneNumber: z.string().regex(CLINIC_PHONE_PATTERN).nullable(),
	lineOaId: z.string().trim().max(CLINIC_LINE_OA_ID_MAX_LENGTH).nullable(),
	addressLine: z.string().trim().max(CLINIC_ADDRESS_LINE_MAX_LENGTH).nullable(),
	subdistrict: z.string().trim().max(CLINIC_ADDRESS_PART_MAX_LENGTH).nullable(),
	district: z.string().trim().max(CLINIC_ADDRESS_PART_MAX_LENGTH).nullable(),
	province: z.string().trim().max(CLINIC_ADDRESS_PART_MAX_LENGTH).nullable(),
	postalCode: z.string().regex(CLINIC_POSTAL_CODE_PATTERN).nullable(),
	createdAt: z.iso.datetime({ offset: true }),
	updatedAt: z.iso.datetime({ offset: true }),
});
export type ClinicProfileDto = z.infer<typeof clinicProfileSchema>;

export const serviceCategorySchema = z.object({
	serviceCategoryId: z.int().positive(),
	categoryCode: standardServiceCategoryCodeSchema.nullable(),
	categoryName: z.string().trim().min(1).max(SERVICE_CATEGORY_NAME_MAX_LENGTH),
	description: z.string().trim().max(SERVICE_DESCRIPTION_MAX_LENGTH).nullable(),
	parentCategoryId: z.int().positive().nullable(),
	isCustom: z.boolean(),
	displayOrder: z.int().min(0).max(SERVICE_DISPLAY_ORDER_MAX),
	createdAt: z.iso.datetime({ offset: true }),
	updatedAt: z.iso.datetime({ offset: true }),
});
export type ServiceCategoryDto = z.infer<typeof serviceCategorySchema>;

export const serviceCategoryTreeNodeSchema = serviceCategorySchema.extend({
	subcategories: z.array(serviceCategorySchema),
});
export type ServiceCategoryTreeNodeDto = z.infer<
	typeof serviceCategoryTreeNodeSchema
>;

export const createdIdResponseSchema = z.object({
	id: z.int().positive(),
});
export type CreatedIdResponseDto = z.infer<typeof createdIdResponseSchema>;

export const serviceCatalogItemSchema = z.object({
	serviceCatalogId: z.int().positive(),
	serviceName: z.string().trim().min(1).max(SERVICE_NAME_MAX_LENGTH),
	serviceCategoryId: z.int().positive(),
	categoryCode: standardServiceCategoryCodeSchema.nullable(),
	description: z.string().trim().max(SERVICE_DESCRIPTION_MAX_LENGTH).nullable(),
	defaultDurationMinutes: z.int().positive(),
	preBufferMinutes: z.int().min(0),
	postBufferMinutes: z.int().min(0),
	requiresAppointment: z.boolean(),
	requiresVeterinarian: z.boolean(),
	isTaxable: z.boolean(),
	status: serviceCatalogStatusSchema,
	createdAt: z.iso.datetime({ offset: true }),
	updatedAt: z.iso.datetime({ offset: true }),
});
export type ServiceCatalogItemDto = z.infer<typeof serviceCatalogItemSchema>;

export const servicePriceSchema = z.object({
	servicePriceId: z.int().positive(),
	serviceCatalogId: z.int().positive(),
	unitPrice: z
		.number()
		.finite()
		.min(0)
		.max(SERVICE_PRICE_MAX_AMOUNT)
		.refine(hasAtMostTwoDecimals),
	priceReason: z
		.string()
		.trim()
		.max(SERVICE_PRICE_REASON_MAX_LENGTH)
		.nullable(),
	effectiveFrom: z.iso.datetime({ offset: true }),
	effectiveTo: z.iso.datetime({ offset: true }).nullable(),
	status: servicePriceStatusSchema,
	createdAt: z.iso.datetime({ offset: true }),
	updatedAt: z.iso.datetime({ offset: true }),
});
export type ServicePriceDto = z.infer<typeof servicePriceSchema>;

export const createdServiceCatalogResponseSchema = z.object({
	id: z.int().positive(),
	initialPriceId: z.int().positive(),
});
export type CreatedServiceCatalogResponseDto = z.infer<
	typeof createdServiceCatalogResponseSchema
>;

export const clinicBusinessHourSchema = z.object({
	businessHourId: z.int().positive(),
	dayOfWeek: z.int().min(1).max(7),
	openTime: z.string().regex(CLINIC_BUSINESS_TIME_PATTERN),
	closeTime: z.string().regex(CLINIC_BUSINESS_TIME_PATTERN),
	isOpen: z.boolean(),
	createdAt: z.iso.datetime({ offset: true }),
	updatedAt: z.iso.datetime({ offset: true }),
});
export type ClinicBusinessHourDto = z.infer<typeof clinicBusinessHourSchema>;

export const clinicClosureSchema = z.object({
	closureId: z.int().positive(),
	closureType: clinicClosureTypeSchema,
	closureName: z.string().trim().min(1).max(CLINIC_CLOSURE_NAME_MAX_LENGTH),
	closureReason: z
		.string()
		.trim()
		.max(CLINIC_CLOSURE_REASON_MAX_LENGTH)
		.nullable(),
	startAt: z.iso.datetime({ offset: true }),
	endAt: z.iso.datetime({ offset: true }),
	isRecurring: z.boolean().default(false),
	recurrenceRule: clinicClosureRecurrenceRuleSchema.nullable().default(null),
	status: clinicClosureStatusSchema,
});
export type ClinicClosureDto = z.infer<typeof clinicClosureSchema>;

export const geoProvinceSchema = z.object({
	code: z.string().min(1),
	nameEn: z.string().min(1),
	nameTh: z.string().min(1),
});
export type GeoProvinceDto = z.infer<typeof geoProvinceSchema>;

export const geoDistrictItemSchema = z.object({
	id: z.string().min(1),
	nameEn: z.string(),
	nameTh: z.string(),
	provinceNameEn: z.string(),
	provinceNameTh: z.string(),
	displayText: z.string(),
});
export type GeoDistrictItemDto = z.infer<typeof geoDistrictItemSchema>;

export const geoSubdistrictItemSchema = z.object({
	id: z.string().min(1),
	nameEn: z.string(),
	nameTh: z.string(),
	districtNameEn: z.string(),
	districtNameTh: z.string(),
	provinceNameEn: z.string(),
	provinceNameTh: z.string(),
	postalCode: z.string(),
	displayText: z.string(),
});
export type GeoSubdistrictItemDto = z.infer<typeof geoSubdistrictItemSchema>;

export const geoAddressSuggestionSchema = z.object({
	id: z.string().min(1),
	subdistrict: z.string(),
	district: z.string(),
	province: z.string(),
	postalCode: z.string(),
	displayText: z.string(),
});
export type GeoAddressSuggestionDto = z.infer<
	typeof geoAddressSuggestionSchema
>;

export const geoPostalLookupResultSchema = z.object({
	postalCode: z.string(),
	province: z.string().nullable(),
	district: z.string().nullable(),
});
export type GeoPostalLookupResultDto = z.infer<
	typeof geoPostalLookupResultSchema
>;
