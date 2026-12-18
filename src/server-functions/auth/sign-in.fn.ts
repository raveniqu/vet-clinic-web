import { createServerFn } from "@tanstack/react-start";
import { signInUseCase } from "#/server/composition/auth.container";
import { signInCredentialsSchema } from "#/shared/schemas/auth/auth-inputs.schema";
import type { AuthenticatedStaffDto } from "#/shared/schemas/auth/auth-responses.schema";
import { publicApiContextMiddleware } from "../middlewares/api-context.middleware";

export const signInFn = createServerFn({ method: "POST" })
	.middleware([publicApiContextMiddleware])
	.validator(signInCredentialsSchema)
	.handler(async ({ data }): Promise<AuthenticatedStaffDto> => {
		return signInUseCase.execute({ payload: data });
	});
