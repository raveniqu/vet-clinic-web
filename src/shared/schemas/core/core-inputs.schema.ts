import { z } from "zod";
import { coreSpeciesGroupSchema } from "./core-enums.schema";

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
