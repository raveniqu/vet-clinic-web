import { z } from "zod";
import {
	SERVICE_CATEGORY_NAME_MAX_LENGTH,
	SERVICE_DESCRIPTION_MAX_LENGTH,
	SERVICE_DISPLAY_ORDER_MAX,
	SERVICE_REORDER_MAX_ITEMS,
	standardServiceCategoryCodeSchema,
} from "#/shared/schemas/core/core-enums.schema";

export const serviceCategoryApiItemSchema = z.object({
	id: z.int().positive(),
	code: standardServiceCategoryCodeSchema.nullable(),
	name: z.string().min(1).max(SERVICE_CATEGORY_NAME_MAX_LENGTH),
	description: z.string().max(SERVICE_DESCRIPTION_MAX_LENGTH).nullable(),
	parent_category_id: z.int().positive().nullable(),
	is_custom: z.boolean(),
	display_order: z.int().min(0).max(SERVICE_DISPLAY_ORDER_MAX),
	created_at: z.iso.datetime({ offset: true }),
	updated_at: z.iso.datetime({ offset: true }),
});
export type ServiceCategoryApiItem = z.infer<
	typeof serviceCategoryApiItemSchema
>;

export const serviceCategoryTreeNodeApiSchema =
	serviceCategoryApiItemSchema.extend({
		subcategories: z.array(serviceCategoryApiItemSchema),
	});
export type ServiceCategoryTreeNodeApi = z.infer<
	typeof serviceCategoryTreeNodeApiSchema
>;

export const getServiceCategoriesApiResponseSchema = z.object({
	service_categories: z.array(serviceCategoryTreeNodeApiSchema),
});
export type GetServiceCategoriesApiResponse = z.infer<
	typeof getServiceCategoriesApiResponseSchema
>;

export const createdIdApiResponseSchema = z.object({
	id: z.int().positive(),
});
export type CreatedIdApiResponse = z.infer<typeof createdIdApiResponseSchema>;

export const createServiceCategoryApiRequestSchema = z.strictObject({
	name: z.string().min(1).max(SERVICE_CATEGORY_NAME_MAX_LENGTH),
	description: z.string().max(SERVICE_DESCRIPTION_MAX_LENGTH).nullable(),
	parent_category_id: z.int().positive(),
});
export type CreateServiceCategoryApiRequest = z.infer<
	typeof createServiceCategoryApiRequestSchema
>;

export const updateServiceCategoryApiRequestSchema = z.strictObject({
	name: z.string().min(1).max(SERVICE_CATEGORY_NAME_MAX_LENGTH),
	description: z.string().max(SERVICE_DESCRIPTION_MAX_LENGTH).nullable(),
	parent_category_id: z.int().positive().nullable(),
});
export type UpdateServiceCategoryApiRequest = z.infer<
	typeof updateServiceCategoryApiRequestSchema
>;

export const reorderServiceCategoriesApiRequestSchema = z.strictObject({
	parent_category_id: z.int().positive().nullable(),
	sorted_ids: z.array(z.int().positive()).min(1).max(SERVICE_REORDER_MAX_ITEMS),
});
export type ReorderServiceCategoriesApiRequest = z.infer<
	typeof reorderServiceCategoriesApiRequestSchema
>;
