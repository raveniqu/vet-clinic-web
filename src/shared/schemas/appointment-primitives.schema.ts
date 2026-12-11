import { z } from "zod";
import { standardServiceCategoryCodeSchema } from "./core.schema";

export const APPOINTMENT_NUMBER_MAX_LENGTH = 30;
export const APPOINTMENT_NUMBER_PATTERN = /^APT-[0-9]{6}-[A-Z]{2}[0-9]{4,}$/;

export const appointmentNumberSchema = z
	.string()
	.trim()
	.max(APPOINTMENT_NUMBER_MAX_LENGTH)
	.regex(APPOINTMENT_NUMBER_PATTERN);
export type AppointmentNumberDto = z.infer<typeof appointmentNumberSchema>;

export const appointmentTypeSchema = z.enum([
	...standardServiceCategoryCodeSchema.options,
	"FOLLOW_UP",
]);
export type AppointmentTypeDto = z.infer<typeof appointmentTypeSchema>;
