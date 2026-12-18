import { z } from "zod";
import { authStaffRoleSchema } from "./auth-enums.schema";

export const authenticatedStaffSchema = z.object({
	staffId: z.int().positive(),
	username: z.string().min(1),
	fullName: z.string().min(1),
	role: authStaffRoleSchema,
	roleLabel: z.string().min(1),
});
export type AuthenticatedStaffDto = z.infer<typeof authenticatedStaffSchema>;

export const currentStaffResponseSchema = authenticatedStaffSchema.nullable();
export type CurrentStaffResponse = z.infer<typeof currentStaffResponseSchema>;
