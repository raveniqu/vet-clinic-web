import { z } from "zod";

export const COST_ESTIMATE_NUMBER_MAX_LENGTH = 30;
export const COST_ESTIMATE_NUMBER_PATTERN = /^EST-[0-9]{6}-[A-Z]{2}[0-9]{4,}$/;

export const costEstimateNumberSchema = z
	.string()
	.trim()
	.max(COST_ESTIMATE_NUMBER_MAX_LENGTH)
	.regex(COST_ESTIMATE_NUMBER_PATTERN);
export type CostEstimateNumberDto = z.infer<typeof costEstimateNumberSchema>;

export const costEstimateStatusSchema = z.enum([
	"DRAFT",
	"PRESENTED",
	"ACCEPTED",
	"DECLINED",
	"EXPIRED",
]);
export type CostEstimateStatusDto = z.infer<typeof costEstimateStatusSchema>;

export const costEstimateItemSourceTypeSchema = z.enum(["SERVICE", "PRODUCT"]);
export type CostEstimateItemSourceTypeDto = z.infer<
	typeof costEstimateItemSourceTypeSchema
>;

export const ESTIMATE_ITEM_NAME_MAX_LENGTH = 200;
export const ESTIMATE_NOTES_MAX_LENGTH = 1000;
