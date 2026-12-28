import { z } from "zod";

export const coreActiveStatusSchema = z.enum(["ACTIVE", "INACTIVE"]);
export type CoreActiveStatusDto = z.infer<typeof coreActiveStatusSchema>;

export const serviceCatalogStatusSchema = z.enum([
	"DRAFT",
	"ACTIVE",
	"INACTIVE",
	"DISCONTINUED",
]);
export type ServiceCatalogStatusDto = z.infer<
	typeof serviceCatalogStatusSchema
>;

export const closureRecurrenceFreqSchema = z.enum([
	"WEEKLY",
	"MONTHLY",
	"YEARLY",
]);
export type ClosureRecurrenceFreqDto = z.infer<
	typeof closureRecurrenceFreqSchema
>;

export const closureRecurrenceWeekdaySchema = z.enum([
	"MO",
	"TU",
	"WE",
	"TH",
	"FR",
	"SA",
	"SU",
]);
export type ClosureRecurrenceWeekdayDto = z.infer<
	typeof closureRecurrenceWeekdaySchema
>;

export const clinicClosureTypeSchema = z.enum([
	"PUBLIC_HOLIDAY",
	"ANNUAL_HOLIDAY",
	"MAINTENANCE",
	"EMERGENCY",
	"SPECIAL_CLOSURE",
]);
export type ClinicClosureTypeDto = z.infer<typeof clinicClosureTypeSchema>;

export const clinicClosureStatusSchema = z.enum([
	"SCHEDULED",
	"ACTIVE",
	"CANCELLED",
	"COMPLETED",
]);
export type ClinicClosureStatusDto = z.infer<typeof clinicClosureStatusSchema>;

export const servicePriceStatusSchema = z.enum([
	"DRAFT",
	"ACTIVE",
	"EXPIRED",
	"CANCELLED",
]);
export type ServicePriceStatusDto = z.infer<typeof servicePriceStatusSchema>;

export const coreSpeciesGroupSchema = z.enum([
	"CANINE",
	"FELINE",
	"RABBIT",
	"HAMSTER",
	"AVIAN",
	"SNAKE",
	"TURTLE",
	"EXOTIC",
]);
export type CoreSpeciesGroupDto = z.infer<typeof coreSpeciesGroupSchema>;

export const standardServiceCategoryCodeSchema = z.enum([
	"CONSULTATION",
	"HEALTH_CHECK",
	"VACCINATION",
	"MEDICAL_TREATMENT",
	"SURGERY",
	"DENTAL",
	"LABORATORY",
	"DIAGNOSTIC_IMAGING",
	"PREVENTIVE_CARE",
	"WOUND_CARE",
	"OTHER_SERVICES",
]);
export type StandardServiceCategoryCodeDto = z.infer<
	typeof standardServiceCategoryCodeSchema
>;

export const CLINIC_NAME_MAX_LENGTH = 150;
export const CLINIC_LICENSE_NUMBER_MAX_LENGTH = 100;
export const CLINIC_TAX_ID_MAX_LENGTH = 20;
export const CLINIC_TAX_ID_PATTERN = /^[0-9]{13}$/;
export const CLINIC_PHONE_NUMBER_MAX_LENGTH = 30;
export const CLINIC_PHONE_PATTERN = /^[0-9]{9,10}$/;
export const CLINIC_LINE_OA_ID_MAX_LENGTH = 100;
export const CLINIC_ADDRESS_LINE_MAX_LENGTH = 255;
export const CLINIC_ADDRESS_PART_MAX_LENGTH = 100;
export const CLINIC_POSTAL_CODE_MAX_LENGTH = 10;
export const CLINIC_POSTAL_CODE_PATTERN = /^\d{5}$/;
export const CLINIC_DEFAULT_VAT_RATE = 7;

export function hasAtMostTwoDecimals(value: number): boolean {
	return Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;
}

export const SERVICE_CATEGORY_NAME_MAX_LENGTH = 150;
export const SERVICE_DESCRIPTION_MAX_LENGTH = 500;
export const SERVICE_NAME_MAX_LENGTH = 200;
export const SERVICE_PRICE_REASON_MAX_LENGTH = 300;
export const SERVICE_DURATION_MIN_MINUTES = 5;
export const SERVICE_DURATION_MAX_MINUTES = 480;
export const SERVICE_BUFFER_MAX_MINUTES = 120;
export const SERVICE_DISPLAY_ORDER_MAX = 32767;
export const SERVICE_DISPLAY_ORDER_STEP = 10;

export const servicePriceEditableStatusSchema = z.enum(["DRAFT", "ACTIVE"]);
export type ServicePriceEditableStatusDto = z.infer<
	typeof servicePriceEditableStatusSchema
>;

export const servicePriceLifecycleStatusSchema = z.enum([
	"ACTIVE",
	"EXPIRED",
	"CANCELLED",
]);
export type ServicePriceLifecycleStatusDto = z.infer<
	typeof servicePriceLifecycleStatusSchema
>;

export const CLINIC_CLOSURE_NAME_MAX_LENGTH = 200;
export const CLINIC_CLOSURE_REASON_MAX_LENGTH = 500;
export const CLINIC_BUSINESS_TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

export const closureFrequencyModeSchema = z.enum(["ONCE", "YEARLY"]);
export type ClosureFrequencyModeDto = z.infer<
	typeof closureFrequencyModeSchema
>;

export const closureListFilterSchema = z.enum(["ACTIVE_ONLY", "ALL"]);
export type ClosureListFilterDto = z.infer<typeof closureListFilterSchema>;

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
