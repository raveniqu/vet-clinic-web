import { createServerFn } from "@tanstack/react-start";
import { createPetSpeciesUseCase } from "#/server/composition/pets.container";
import { createPetSpeciesInputSchema } from "#/shared/schemas/pets/pet-inputs.schema";
import type { CreatedPetResourceResponse } from "#/shared/schemas/pets/pet-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const createPetSpeciesFn = createServerFn({ method: "POST" })
	.middleware([apiContextMiddleware])
	.validator(createPetSpeciesInputSchema)
	.handler(async ({ data }): Promise<CreatedPetResourceResponse> => {
		return createPetSpeciesUseCase.execute({ payload: data });
	});
