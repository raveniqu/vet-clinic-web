import { createServerFn } from "@tanstack/react-start";
import { listPetWeightsUseCase } from "#/server/composition/pets.container";
import { petIdParamSchema } from "#/shared/schemas/pets/pet-inputs.schema";
import type { PetWeightListResponse } from "#/shared/schemas/pets/pet-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const listPetWeightsFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.validator(petIdParamSchema)
	.handler(async ({ data }): Promise<PetWeightListResponse> => {
		return listPetWeightsUseCase.execute({ petId: data.petId });
	});
