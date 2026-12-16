import { z } from "zod";

export const signInResponseSchema = z.object({
	employeeId: z.int().positive(),
	username: z.string().min(1),
	displayName: z.string().min(1),
	roleLabel: z.string().min(1),
});

export type SignInResponse = z.infer<typeof signInResponseSchema>;
