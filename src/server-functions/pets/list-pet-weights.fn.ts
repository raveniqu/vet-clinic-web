import { createServerFn } from "@tanstack/react-start";
import { listPetWeightsUseCase } from "#/server/composition/pets.container";
import type { PetWeightListResponse } from "#/shared/schemas/pets.schema";
import { petIdParamSchema } from "#/shared/schemas/pets.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const listPetWeightsFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.validator(petIdParamSchema)
	.handler(async ({ data }): Promise<PetWeightListResponse> => {
		return listPetWeightsUseCase.execute({ petId: data.petId });
	});
