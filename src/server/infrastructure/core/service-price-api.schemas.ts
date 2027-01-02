import { z } from "zod";
import {
	hasAtMostTwoDecimals,
	SERVICE_PRICE_MAX_AMOUNT,
	SERVICE_PRICE_REASON_MAX_LENGTH,
	servicePriceEditableStatusSchema,
	servicePriceLifecycleStatusSchema,
	servicePriceStatusSchema,
} from "#/shared/schemas/core/core-enums.schema";

export const servicePriceApiItemSchema = z.object({
	id: z.int().positive(),
	service_catalog_id: z.int().positive(),
	unit_price: z
		.number()
		.finite()
		.min(0)
		.max(SERVICE_PRICE_MAX_AMOUNT)
		.refine(hasAtMostTwoDecimals),
	price_reason: z.string().max(SERVICE_PRICE_REASON_MAX_LENGTH).nullable(),
	effective_from: z.iso.datetime({ offset: true }),
	effective_to: z.iso.datetime({ offset: true }).nullable(),
	status: servicePriceStatusSchema,
	created_at: z.iso.datetime({ offset: true }),
	updated_at: z.iso.datetime({ offset: true }),
});
export type ServicePriceApiItem = z.infer<typeof servicePriceApiItemSchema>;

export const getServicePricesApiResponseSchema = z.object({
	service_prices: z.array(servicePriceApiItemSchema),
});
export type GetServicePricesApiResponse = z.infer<
	typeof getServicePricesApiResponseSchema
>;

export const createdServicePriceApiResponseSchema = z.object({
	id: z.int().positive(),
});
export type CreatedServicePriceApiResponse = z.infer<
	typeof createdServicePriceApiResponseSchema
>;

export const createInitialServicePriceApiRequestSchema = z.strictObject({
	unit_price: z
		.number()
		.finite()
		.min(0)
		.max(SERVICE_PRICE_MAX_AMOUNT)
		.refine(hasAtMostTwoDecimals),
	price_reason: z.string().max(SERVICE_PRICE_REASON_MAX_LENGTH).nullable(),
	effective_from: z.iso.datetime({ offset: true }),
	effective_to: z.iso.datetime({ offset: true }).nullable(),
	status: servicePriceEditableStatusSchema,
});
export type CreateInitialServicePriceApiRequest = z.infer<
	typeof createInitialServicePriceApiRequestSchema
>;

export const createServicePriceApiRequestSchema = z.strictObject({
	service_catalog_id: z.int().positive(),
	unit_price: z
		.number()
		.finite()
		.min(0)
		.max(SERVICE_PRICE_MAX_AMOUNT)
		.refine(hasAtMostTwoDecimals),
	price_reason: z.string().max(SERVICE_PRICE_REASON_MAX_LENGTH).nullable(),
	effective_from: z.iso.datetime({ offset: true }),
	effective_to: z.iso.datetime({ offset: true }).nullable(),
	status: servicePriceEditableStatusSchema,
	auto_close_active_overlap: z.boolean(),
});
export type CreateServicePriceApiRequest = z.infer<
	typeof createServicePriceApiRequestSchema
>;

export const updateServicePriceApiRequestSchema = z.strictObject({
	unit_price: z
		.number()
		.finite()
		.min(0)
		.max(SERVICE_PRICE_MAX_AMOUNT)
		.refine(hasAtMostTwoDecimals),
	price_reason: z.string().max(SERVICE_PRICE_REASON_MAX_LENGTH).nullable(),
	effective_from: z.iso.datetime({ offset: true }),
	effective_to: z.iso.datetime({ offset: true }).nullable(),
});
export type UpdateServicePriceApiRequest = z.infer<
	typeof updateServicePriceApiRequestSchema
>;

export const updateServicePriceStatusApiRequestSchema = z.strictObject({
	status: servicePriceLifecycleStatusSchema,
	auto_close_active_overlap: z.boolean().optional(),
});
export type UpdateServicePriceStatusApiRequest = z.infer<
	typeof updateServicePriceStatusApiRequestSchema
>;
