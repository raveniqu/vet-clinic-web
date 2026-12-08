import { createServerFn } from "@tanstack/react-start";
import { createPetBreedUseCase } from "#/server/composition/pets.container";
import type { CreatedPetResourceResponse } from "#/shared/schemas/pets.schema";
import { createPetBreedInputSchema } from "#/shared/schemas/pets.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const createPetBreedFn = createServerFn({ method: "POST" })
	.middleware([apiContextMiddleware])
	.validator(createPetBreedInputSchema)
	.handler(async ({ data }): Promise<CreatedPetResourceResponse> => {
		return createPetBreedUseCase.execute({ payload: data });
	});
