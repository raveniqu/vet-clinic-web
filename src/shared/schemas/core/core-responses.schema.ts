import { z } from "zod";
import {
	CLINIC_ADDRESS_LINE_MAX_LENGTH,
	CLINIC_ADDRESS_PART_MAX_LENGTH,
	CLINIC_LICENSE_NUMBER_MAX_LENGTH,
	CLINIC_LINE_OA_ID_MAX_LENGTH,
	CLINIC_NAME_MAX_LENGTH,
	CLINIC_PHONE_NUMBER_MAX_LENGTH,
	CLINIC_POSTAL_CODE_MAX_LENGTH,
	CLINIC_TAX_ID_MAX_LENGTH,
	clinicClosureStatusSchema,
	clinicClosureTypeSchema,
	closureRecurrenceFreqSchema,
	closureRecurrenceWeekdaySchema,
	coreActiveStatusSchema,
	SERVICE_CATEGORY_NAME_MAX_LENGTH,
	SERVICE_DESCRIPTION_MAX_LENGTH,
	SERVICE_NAME_MAX_LENGTH,
	SERVICE_PRICE_REASON_MAX_LENGTH,
	serviceCatalogStatusSchema,
	servicePriceStatusSchema,
} from "./core-enums.schema";

export const clinicProfileSchema = z.object({
	clinicName: z.string().trim().min(1).max(CLINIC_NAME_MAX_LENGTH),
	licenseNumber: z
		.string()
		.trim()
		.max(CLINIC_LICENSE_NUMBER_MAX_LENGTH)
		.nullable(),
	taxId: z.string().trim().max(CLINIC_TAX_ID_MAX_LENGTH).nullable(),
	isVatRegistered: z.boolean(),
	defaultVatRate: z.number().finite().min(0).max(100),
	phoneNumber: z.string().trim().max(CLINIC_PHONE_NUMBER_MAX_LENGTH).nullable(),
	lineOaId: z.string().trim().max(CLINIC_LINE_OA_ID_MAX_LENGTH).nullable(),
	addressLine: z.string().trim().max(CLINIC_ADDRESS_LINE_MAX_LENGTH).nullable(),
	subdistrict: z.string().trim().max(CLINIC_ADDRESS_PART_MAX_LENGTH).nullable(),
	district: z.string().trim().max(CLINIC_ADDRESS_PART_MAX_LENGTH).nullable(),
	province: z.string().trim().max(CLINIC_ADDRESS_PART_MAX_LENGTH).nullable(),
	postalCode: z.string().trim().max(CLINIC_POSTAL_CODE_MAX_LENGTH).nullable(),
	createdAt: z.iso.datetime({ offset: true }),
	updatedAt: z.iso.datetime({ offset: true }),
});
export type ClinicProfileDto = z.infer<typeof clinicProfileSchema>;

export const serviceCategorySchema = z.object({
	serviceCategoryId: z.int().positive(),
	categoryCode: z.string().trim().min(1).max(30),
	categoryName: z.string().trim().min(1).max(SERVICE_CATEGORY_NAME_MAX_LENGTH),
	description: z
		.string()
		.trim()
		.max(SERVICE_DESCRIPTION_MAX_LENGTH)
		.nullable()
		.default(null),
	parentCategoryId: z.int().positive().nullable().default(null),
	displayOrder: z.int().min(0).default(0),
	status: coreActiveStatusSchema,
});
export type ServiceCategoryDto = z.infer<typeof serviceCategorySchema>;

export const serviceCatalogItemSchema = z.object({
	serviceCatalogId: z.int().positive(),
	serviceName: z.string().trim().min(1).max(SERVICE_NAME_MAX_LENGTH),
	serviceCategoryId: z.int().positive(),
	categoryCode: z.string().trim().min(1).max(30),
	description: z
		.string()
		.trim()
		.max(SERVICE_DESCRIPTION_MAX_LENGTH)
		.nullable()
		.default(null),
	defaultDurationMinutes: z.int().positive(),
	preBufferMinutes: z.int().min(0).default(0),
	postBufferMinutes: z.int().min(0).default(0),
	requiresAppointment: z.boolean().default(true),
	requiresVeterinarian: z.boolean().default(true),
	isTaxable: z.boolean().default(false),
	status: serviceCatalogStatusSchema,
	displayOrder: z.int().min(0).default(0),
});
export type ServiceCatalogItemDto = z.infer<typeof serviceCatalogItemSchema>;

export const servicePriceSchema = z.object({
	servicePriceId: z.int().positive(),
	serviceCatalogId: z.int().positive(),
	unitPrice: z.number().finite().min(0),
	effectiveFrom: z.iso.datetime({ offset: true }),
	effectiveTo: z.iso.datetime({ offset: true }).nullable(),
	status: servicePriceStatusSchema,
	priceReason: z
		.string()
		.trim()
		.max(SERVICE_PRICE_REASON_MAX_LENGTH)
		.nullable()
		.default(null),
});
export type ServicePriceDto = z.infer<typeof servicePriceSchema>;

export const clinicBusinessHourSchema = z.object({
	businessHourId: z.int().positive(),
	dayOfWeek: z.int().min(1).max(7),
	sessionNumber: z.int().min(1),
	openTime: z.string().regex(/^\d{2}:\d{2}$/),
	closeTime: z.string().regex(/^\d{2}:\d{2}$/),
	effectiveFrom: z.iso.date(),
	effectiveTo: z.iso.date().nullable(),
	status: coreActiveStatusSchema,
});
export type ClinicBusinessHourDto = z.infer<typeof clinicBusinessHourSchema>;

export const clinicClosureRecurrenceRuleSchema = z.object({
	freq: closureRecurrenceFreqSchema,
	interval: z.int().positive().default(1),
	bymonth: z.array(z.int().min(1).max(12)).optional(),
	bymonthday: z.array(z.int().min(1).max(31)).optional(),
	byweekday: z.array(closureRecurrenceWeekdaySchema).optional(),
	bysetpos: z
		.union([z.int().min(-5).max(5), z.array(z.int().min(-5).max(5))])
		.optional(),
	until: z.iso.date().nullable().optional(),
});
export type ClinicClosureRecurrenceRuleDto = z.infer<
	typeof clinicClosureRecurrenceRuleSchema
>;

export const clinicClosureSchema = z.object({
	closureId: z.int().positive(),
	closureType: clinicClosureTypeSchema,
	closureName: z.string().trim().min(1).max(200),
	closureReason: z.string().nullable(),
	startAt: z.iso.datetime({ offset: true }),
	endAt: z.iso.datetime({ offset: true }),
	isRecurring: z.boolean().default(false),
	recurrenceRule: clinicClosureRecurrenceRuleSchema.nullable().default(null),
	status: clinicClosureStatusSchema,
});
export type ClinicClosureDto = z.infer<typeof clinicClosureSchema>;

export const clinicScheduleConfigSchema = z.object({
	businessHours: z.array(clinicBusinessHourSchema),
	closures: z.array(clinicClosureSchema),
});
export type ClinicScheduleConfigDto = z.infer<
	typeof clinicScheduleConfigSchema
>;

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
