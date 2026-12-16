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
