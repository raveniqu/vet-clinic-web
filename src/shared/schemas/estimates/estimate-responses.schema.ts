import { z } from "zod";
import { encounterNumberSchema } from "#/shared/schemas/encounters/encounter-enums.schema";
import { createPaginatedResultSchema } from "#/shared/schemas/pagination.schema";
import {
	costEstimateItemSourceTypeSchema,
	costEstimateNumberSchema,
	costEstimateStatusSchema,
	ESTIMATE_ITEM_NAME_MAX_LENGTH,
	ESTIMATE_NOTES_MAX_LENGTH,
} from "./estimate-enums.schema";

export const costEstimateItemSchema = z.object({
	estimateItemId: z.int().positive(),
	costEstimateId: z.int().positive(),
	itemSourceType: costEstimateItemSourceTypeSchema,
	serviceCatalogId: z.int().positive().nullable(),
	productId: z.int().positive().nullable(),
	itemNameSnapshot: z.string().trim().min(1).max(ESTIMATE_ITEM_NAME_MAX_LENGTH),
	quantity: z.number().positive(),
	unitPriceMin: z.number().nonnegative(),
	unitPriceMax: z.number().nonnegative(),
	createdAt: z.string(),
});
export type CostEstimateItemDto = z.infer<typeof costEstimateItemSchema>;

export const costEstimateRecordSchema = z.object({
	costEstimateId: z.int().positive(),
	estimateNumber: costEstimateNumberSchema,
	encounterId: z.int().positive().nullable(),
	encounterNumber: encounterNumberSchema.nullable().default(null),
	ownerId: z.int().positive(),
	ownerName: z.string().trim().min(1).max(255),
	petId: z.int().positive(),
	petName: z.string().trim().min(1).max(150),
	estimatedMinTotal: z.number().nonnegative(),
	estimatedMaxTotal: z.number().nonnegative(),
	validUntil: z.iso.date().nullable(),
	estimateStatus: costEstimateStatusSchema,
	notes: z.string().trim().max(ESTIMATE_NOTES_MAX_LENGTH).nullable(),
	createdAt: z.string(),
	updatedAt: z.string(),
	createdBy: z.int().positive(),
	createdByName: z.string().trim().min(1).max(200),
	updatedBy: z.int().positive().nullable(),
	updatedByName: z.string().trim().max(200).nullable(),
	items: z.array(costEstimateItemSchema),
});
export type CostEstimateRecordDto = z.infer<typeof costEstimateRecordSchema>;

export const encounterEstimatesResponseSchema = z.object({
	encounterId: z.int().positive(),
	estimates: z.array(costEstimateRecordSchema),
});
export type EncounterEstimatesResponse = z.infer<
	typeof encounterEstimatesResponseSchema
>;

export const estimateListResponseSchema = createPaginatedResultSchema(
	costEstimateRecordSchema,
);
export type EstimateListResponse = z.infer<typeof estimateListResponseSchema>;

export const costEstimateMutationResponseSchema = z.object({
	estimate: costEstimateRecordSchema,
});
export type CostEstimateMutationResponse = z.infer<
	typeof costEstimateMutationResponseSchema
>;
