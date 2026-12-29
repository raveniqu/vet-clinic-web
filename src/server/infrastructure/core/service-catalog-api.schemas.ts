import { z } from "zod";
import {
	SERVICE_BUFFER_MAX_MINUTES,
	SERVICE_DESCRIPTION_MAX_LENGTH,
	SERVICE_DURATION_MAX_MINUTES,
	SERVICE_DURATION_MIN_MINUTES,
	SERVICE_NAME_MAX_LENGTH,
	serviceCatalogStatusSchema,
	standardServiceCategoryCodeSchema,
} from "#/shared/schemas/core/core-enums.schema";
import {
	createInitialServicePriceApiRequestSchema,
	servicePriceApiItemSchema,
} from "./service-price-api.schemas";

export const serviceCatalogApiItemSchema = z.object({
	id: z.int().positive(),
	service_name: z.string().min(1).max(SERVICE_NAME_MAX_LENGTH),
	service_category_id: z.int().positive(),
	category_code: standardServiceCategoryCodeSchema.nullable(),
	description: z.string().max(SERVICE_DESCRIPTION_MAX_LENGTH).nullable(),
	service_duration_minutes: z
		.int()
		.min(SERVICE_DURATION_MIN_MINUTES)
		.max(SERVICE_DURATION_MAX_MINUTES),
	pre_buffer_minutes: z.int().min(0).max(SERVICE_BUFFER_MAX_MINUTES),
	post_buffer_minutes: z.int().min(0).max(SERVICE_BUFFER_MAX_MINUTES),
	requires_appointment: z.boolean(),
	requires_veterinarian: z.boolean(),
	is_taxable: z.boolean(),
	status: serviceCatalogStatusSchema,
	created_at: z.iso.datetime({ offset: true }),
	updated_at: z.iso.datetime({ offset: true }),
});
export type ServiceCatalogApiItem = z.infer<typeof serviceCatalogApiItemSchema>;

export const getServiceCatalogsApiResponseSchema = z.object({
	service_catalogs: z.array(serviceCatalogApiItemSchema),
});
export type GetServiceCatalogsApiResponse = z.infer<
	typeof getServiceCatalogsApiResponseSchema
>;

export const createServiceCatalogApiRequestSchema = z.strictObject({
	service_name: z.string().min(1).max(SERVICE_NAME_MAX_LENGTH),
	service_category_id: z.int().positive(),
	description: z.string().max(SERVICE_DESCRIPTION_MAX_LENGTH).nullable(),
	service_duration_minutes: z
		.int()
		.min(SERVICE_DURATION_MIN_MINUTES)
		.max(SERVICE_DURATION_MAX_MINUTES),
	pre_buffer_minutes: z.int().min(0).max(SERVICE_BUFFER_MAX_MINUTES),
	post_buffer_minutes: z.int().min(0).max(SERVICE_BUFFER_MAX_MINUTES),
	requires_appointment: z.boolean(),
	requires_veterinarian: z.boolean(),
	is_taxable: z.boolean(),
	status: serviceCatalogStatusSchema,
	initial_price: createInitialServicePriceApiRequestSchema,
});
export type CreateServiceCatalogApiRequest = z.infer<
	typeof createServiceCatalogApiRequestSchema
>;

export const createServiceCatalogApiResponseSchema =
	serviceCatalogApiItemSchema.extend({
		initial_price: servicePriceApiItemSchema,
	});
export type CreateServiceCatalogApiResponse = z.infer<
	typeof createServiceCatalogApiResponseSchema
>;

export const updateServiceCatalogApiRequestSchema = z.strictObject({
	service_name: z.string().min(1).max(SERVICE_NAME_MAX_LENGTH),
	service_category_id: z.int().positive(),
	description: z.string().max(SERVICE_DESCRIPTION_MAX_LENGTH).nullable(),
	service_duration_minutes: z
		.int()
		.min(SERVICE_DURATION_MIN_MINUTES)
		.max(SERVICE_DURATION_MAX_MINUTES),
	pre_buffer_minutes: z.int().min(0).max(SERVICE_BUFFER_MAX_MINUTES),
	post_buffer_minutes: z.int().min(0).max(SERVICE_BUFFER_MAX_MINUTES),
	requires_appointment: z.boolean(),
	requires_veterinarian: z.boolean(),
	is_taxable: z.boolean(),
	status: serviceCatalogStatusSchema,
});
export type UpdateServiceCatalogApiRequest = z.infer<
	typeof updateServiceCatalogApiRequestSchema
>;
