import { z } from "zod";
import {
	clinicClosureStatusSchema,
	clinicClosureTypeSchema,
	coreActiveStatusSchema,
	coreSpeciesGroupSchema,
	serviceCatalogStatusSchema,
	servicePriceStatusSchema,
	unitOfServiceSchema,
} from "./core-enums.schema";

export const serviceCategorySchema = z.object({
	serviceCategoryId: z.int().positive(),
	categoryCode: z.string().trim().min(1).max(30),
	categoryName: z.string().trim().min(1).max(150),
	categoryNameEn: z.string().trim().max(150).nullable().default(null),
	description: z.string().trim().max(500).nullable().default(null),
	parentCategoryId: z.int().positive().nullable().default(null),
	displayOrder: z.int().min(0).default(0),
	status: coreActiveStatusSchema,
});
export type ServiceCategoryDto = z.infer<typeof serviceCategorySchema>;

export const serviceCatalogMetadataSchema = z.object({
	applicableSpeciesGroups: z.array(coreSpeciesGroupSchema).optional(),
	isFrequentInSmallClinic: z.boolean().optional(),
	companionCategoryCodes: z.array(z.string().trim().min(1).max(30)).optional(),
	visitIntentHint: z.enum(["FOLLOW_UP", "TREATMENT"]).optional(),
	isCustom: z.boolean().optional(),
});
export type ServiceCatalogMetadataDto = z.infer<
	typeof serviceCatalogMetadataSchema
>;

export const serviceCatalogItemSchema = z.object({
	serviceCatalogId: z.int().positive(),
	serviceCode: z.string().trim().min(1).max(50),
	serviceName: z.string().trim().min(1).max(200),
	serviceNameEn: z.string().trim().max(200).nullable().default(null),
	serviceCategoryId: z.int().positive(),
	categoryCode: z.string().trim().min(1).max(30),
	description: z.string().trim().max(500).nullable().default(null),
	unitOfService: unitOfServiceSchema.default("PER_SERVICE"),
	defaultDurationMinutes: z.int().positive(),
	preBufferMinutes: z.int().min(0).default(0),
	postBufferMinutes: z.int().min(0).default(0),
	requiresAppointment: z.boolean().default(true),
	requiresVeterinarian: z.boolean().default(true),
	isTaxable: z.boolean().default(false),
	status: serviceCatalogStatusSchema,
	displayOrder: z.int().min(0).default(0),
	metadata: serviceCatalogMetadataSchema.nullable().default(null),
});
export type ServiceCatalogItemDto = z.infer<typeof serviceCatalogItemSchema>;

export const servicePriceSchema = z.object({
	servicePriceId: z.int().positive(),
	serviceCatalogId: z.int().positive(),
	unitPrice: z.number().min(0),
	effectiveFrom: z.iso.datetime({ offset: true }),
	effectiveTo: z.iso.datetime({ offset: true }).nullable(),
	status: servicePriceStatusSchema,
	priceReason: z.string().trim().max(300).nullable().default(null),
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

export const clinicClosureSchema = z.object({
	closureId: z.int().positive(),
	closureType: clinicClosureTypeSchema,
	closureName: z.string().trim().min(1).max(200),
	closureReason: z.string().nullable(),
	startAt: z.iso.datetime({ offset: true }),
	endAt: z.iso.datetime({ offset: true }),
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
