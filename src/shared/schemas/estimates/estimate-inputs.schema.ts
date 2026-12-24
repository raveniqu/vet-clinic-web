import { z } from "zod";
import { encounterActorRoleSchema } from "#/shared/schemas/encounters/encounter-inputs.schema";
import {
	DEFAULT_PAGE,
	DEFAULT_PAGE_SIZE,
} from "#/shared/schemas/pagination.schema";
import {
	costEstimateItemSourceTypeSchema,
	costEstimateStatusSchema,
	ESTIMATE_ITEM_NAME_MAX_LENGTH,
	ESTIMATE_NOTES_MAX_LENGTH,
} from "./estimate-enums.schema";

const estimateActorFields = {
	actorStaffId: z.int().positive(),
	actorRole: encounterActorRoleSchema,
};

export const costEstimateLineInputSchema = z
	.object({
		itemSourceType: costEstimateItemSourceTypeSchema,
		serviceCatalogId: z.int().positive().nullable().default(null),
		productId: z.int().positive().nullable().default(null),
		itemNameSnapshot: z
			.string()
			.trim()
			.min(1, "กรุณาระบุชื่อรายการประมาณการ")
			.max(ESTIMATE_ITEM_NAME_MAX_LENGTH, "ชื่อรายการต้องไม่เกิน 200 ตัวอักษร"),
		quantity: z
			.number()
			.positive("จำนวนต้องมากกว่า 0")
			.max(9999, "จำนวนต้องไม่เกิน 9,999"),
		unitPriceMin: z.number().nonnegative("ราคาต่ำสุดต้องไม่ติดลบ"),
		unitPriceMax: z.number().nonnegative("ราคาสูงสุดต้องไม่ติดลบ"),
	})
	.superRefine((data, ctx) => {
		if (data.unitPriceMax < data.unitPriceMin) {
			ctx.addIssue({
				code: "custom",
				message: "ราคาสูงสุดต่อหน่วยต้องมากกว่าหรือเท่ากับราคาต่ำสุด",
				path: ["unitPriceMax"],
			});
		}
		if (data.itemSourceType === "SERVICE" && data.serviceCatalogId === null) {
			ctx.addIssue({
				code: "custom",
				message: "รายการบริการต้องอ้างอิงรหัสบริการหลักของคลินิก",
				path: ["serviceCatalogId"],
			});
		}
		if (data.itemSourceType === "PRODUCT" && data.productId === null) {
			ctx.addIssue({
				code: "custom",
				message: "รายการยาหรือเวชภัณฑ์ต้องอ้างอิงรหัสสินค้าในคลัง",
				path: ["productId"],
			});
		}
	});
export type CostEstimateLineInput = z.infer<typeof costEstimateLineInputSchema>;

export const createCostEstimateInputSchema = z.object({
	...estimateActorFields,
	encounterId: z.int().positive().nullable().default(null),
	ownerId: z.int().positive(),
	petId: z.int().positive(),
	validUntil: z.iso.date().nullable().default(null),
	initialStatus: z
		.enum(["DRAFT", "PRESENTED", "ACCEPTED"])
		.default("PRESENTED"),
	notes: z
		.string()
		.trim()
		.max(ESTIMATE_NOTES_MAX_LENGTH, "หมายเหตุต้องไม่เกิน 1,000 ตัวอักษร")
		.nullable()
		.default(null),
	items: z
		.array(costEstimateLineInputSchema)
		.min(1, "กรุณาเพิ่มรายการอย่างน้อย 1 รายการในใบประเมินค่ารักษา")
		.max(40, "เพิ่มรายการได้สูงสุด 40 รายการต่อใบประเมิน"),
});
export type CreateCostEstimateInput = z.infer<
	typeof createCostEstimateInputSchema
>;

export const updateCostEstimateStatusInputSchema = z.object({
	...estimateActorFields,
	costEstimateId: z.int().positive(),
	targetStatus: costEstimateStatusSchema,
	notes: z
		.string()
		.trim()
		.max(ESTIMATE_NOTES_MAX_LENGTH, "หมายเหตุต้องไม่เกิน 1,000 ตัวอักษร")
		.nullable()
		.optional(),
});
export type UpdateCostEstimateStatusInput = z.infer<
	typeof updateCostEstimateStatusInputSchema
>;

export const estimateListQueryInputSchema = z.object({
	page: z.coerce.number().int().min(1).default(DEFAULT_PAGE),
	limit: z.coerce.number().int().min(1).max(100).default(DEFAULT_PAGE_SIZE),
	encounterId: z.coerce.number().int().positive().optional(),
	petId: z.coerce.number().int().positive().optional(),
	ownerId: z.coerce.number().int().positive().optional(),
	statuses: z.array(costEstimateStatusSchema).optional(),
});
export type EstimateListQueryInput = z.infer<
	typeof estimateListQueryInputSchema
>;
