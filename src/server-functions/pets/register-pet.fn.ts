import { createServerFn } from "@tanstack/react-start";
import { registerPetUseCase } from "#/server/composition/pets.container";
import { registerPetInputSchema } from "#/shared/schemas/pets/pet-inputs.schema";
import type { PetDetailResponse } from "#/shared/schemas/pets/pet-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const registerPetFn = createServerFn({ method: "POST" })
	.middleware([apiContextMiddleware])
	.validator(registerPetInputSchema)
	.handler(async ({ data }): Promise<PetDetailResponse> => {
		return registerPetUseCase.execute({ payload: data });
	});
