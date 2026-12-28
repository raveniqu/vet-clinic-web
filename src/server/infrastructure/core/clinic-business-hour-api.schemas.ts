import { z } from "zod";
import { CLINIC_BUSINESS_TIME_PATTERN } from "#/shared/schemas/core/core-enums.schema";

export const clinicBusinessHourApiItemSchema = z.object({
	id: z.int().positive(),
	day_of_week: z.int().min(1).max(7),
	open_time: z.string().regex(CLINIC_BUSINESS_TIME_PATTERN),
	close_time: z.string().regex(CLINIC_BUSINESS_TIME_PATTERN),
	is_open: z.boolean(),
	created_at: z.iso.datetime({ offset: true }),
	updated_at: z.iso.datetime({ offset: true }),
});
export type ClinicBusinessHourApiItem = z.infer<
	typeof clinicBusinessHourApiItemSchema
>;

export const getClinicBusinessHoursApiResponseSchema = z.object({
	business_hours: z.array(clinicBusinessHourApiItemSchema),
});
export type GetClinicBusinessHoursApiResponse = z.infer<
	typeof getClinicBusinessHoursApiResponseSchema
>;

export const updateClinicBusinessHourApiItemSchema = z.strictObject({
	id: z.int().positive(),
	open_time: z.string().regex(CLINIC_BUSINESS_TIME_PATTERN),
	close_time: z.string().regex(CLINIC_BUSINESS_TIME_PATTERN),
	is_open: z.boolean(),
});
export type UpdateClinicBusinessHourApiItem = z.infer<
	typeof updateClinicBusinessHourApiItemSchema
>;

export const updateClinicBusinessHoursApiRequestSchema = z.strictObject({
	business_hours: z.array(updateClinicBusinessHourApiItemSchema).min(1).max(7),
});
export type UpdateClinicBusinessHoursApiRequest = z.infer<
	typeof updateClinicBusinessHoursApiRequestSchema
>;
