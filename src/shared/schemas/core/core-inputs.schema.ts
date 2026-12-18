import { z } from "zod";
import {
	CLINIC_ADDRESS_LINE_MAX_LENGTH,
	CLINIC_ADDRESS_PART_MAX_LENGTH,
	CLINIC_LICENSE_NUMBER_MAX_LENGTH,
	CLINIC_LINE_OA_ID_MAX_LENGTH,
	CLINIC_NAME_MAX_LENGTH,
	CLINIC_PHONE_NUMBER_MAX_LENGTH,
	CLINIC_PHONE_PATTERN,
	CLINIC_POSTAL_CODE_MAX_LENGTH,
	CLINIC_POSTAL_CODE_PATTERN,
	CLINIC_TAX_ID_MAX_LENGTH,
	CLINIC_TAX_ID_PATTERN,
} from "./core-enums.schema";

export const updateClinicProfileInputSchema = z.object({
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
		.refine(
			(value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6,
			"อัตราภาษีเริ่มต้นรองรับทศนิยมไม่เกิน 2 ตำแหน่ง",
		),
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
});
export type UpdateClinicProfileInput = z.infer<
	typeof updateClinicProfileInputSchema
>;

export const createServiceCategoryInputSchema = z.object({
	categoryName: z
		.string()
		.trim()
		.min(1, "กรุณาระบุชื่อหมวดบริการ")
		.max(150, "ชื่อหมวดบริการต้องไม่เกิน 150 ตัวอักษร"),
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
