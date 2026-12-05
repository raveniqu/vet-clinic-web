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

export const unitOfServiceSchema = z.enum([
	"PER_SERVICE",
	"PER_SESSION",
	"PER_VISIT",
	"PER_HOUR",
	"PER_PROCEDURE",
]);
export type UnitOfServiceDto = z.infer<typeof unitOfServiceSchema>;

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

export const createServiceCategoryInputSchema = z.object({
	categoryName: z
		.string()
		.trim()
		.min(1, "กรุณาระบุชื่อหมวดบริการ")
		.max(150, "ชื่อหมวดบริการต้องไม่เกิน 150 ตัวอักษร"),
	categoryNameEn: z.string().trim().max(150).nullable().optional(),
	description: z.string().trim().max(500).nullable().optional(),
	parentCategoryId: z.int().positive("กรุณาเลือกหมวดหมู่หลักสำหรับแสดงสีบนปฏิทิน"),
});
export type CreateServiceCategoryInput = z.infer<
	typeof createServiceCategoryInputSchema
>;

export const createServiceCatalogInputSchema = z.object({
	serviceName: z
		.string()
		.trim()
		.min(1, "กรุณาระบุชื่อรายการบริการ")
		.max(200, "ชื่อรายการบริการต้องไม่เกิน 200 ตัวอักษร"),
	serviceCategoryId: z.int().positive("กรุณาเลือกหมวดบริการ"),
	defaultDurationMinutes: z
		.int()
		.min(5, "ระยะเวลาต้องไม่น้อยกว่า 5 นาที")
		.max(240, "ระยะเวลาต้องไม่เกิน 240 นาที"),
	preBufferMinutes: z.int().min(0).max(60).default(0),
	postBufferMinutes: z.int().min(0).max(60).default(0),
	requiresVeterinarian: z.boolean().default(true),
	applicableSpeciesGroups: z.array(coreSpeciesGroupSchema).optional(),
	visitIntentHint: z.enum(["FOLLOW_UP", "TREATMENT"]).optional(),
	initialUnitPrice: z.number().min(0).optional(),
});
export type CreateServiceCatalogInput = z.infer<
	typeof createServiceCatalogInputSchema
>;
