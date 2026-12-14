import { z } from "zod";

export const emergencyRegistrationResponseSchema = z.object({
	ownerId: z.int().positive(),
	petId: z.int().positive(),
});
export type EmergencyRegistrationResponse = z.infer<
	typeof emergencyRegistrationResponseSchema
>;
