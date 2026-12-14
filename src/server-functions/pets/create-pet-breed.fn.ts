import { createServerFn } from "@tanstack/react-start";
import { createPetBreedUseCase } from "#/server/composition/pets.container";
import { createPetBreedInputSchema } from "#/shared/schemas/pets/pet-inputs.schema";
import type { CreatedPetResourceResponse } from "#/shared/schemas/pets/pet-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const createPetBreedFn = createServerFn({ method: "POST" })
	.middleware([apiContextMiddleware])
	.validator(createPetBreedInputSchema)
	.handler(async ({ data }): Promise<CreatedPetResourceResponse> => {
		return createPetBreedUseCase.execute({ payload: data });
	});
