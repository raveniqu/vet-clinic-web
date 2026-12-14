import { z } from "zod";

export const emergencyRegistrationApiRequestSchema = z.strictObject({
	prefix: z.enum(["MR", "MRS", "MS"]),
	first_name: z.string().min(1).max(255),
	phone_no: z.string().min(1).max(30),
	pet_name: z.string().min(1).max(150),
	pet_species_id: z.int().positive(),
});
export type EmergencyRegistrationApiRequest = z.infer<
	typeof emergencyRegistrationApiRequestSchema
>;

export const emergencyRegistrationApiResponseSchema = z.object({
	owner_id: z.int().positive(),
	pet_id: z.int().positive(),
});
export type EmergencyRegistrationApiResponse = z.infer<
	typeof emergencyRegistrationApiResponseSchema
>;
