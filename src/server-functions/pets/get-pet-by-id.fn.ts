import { createServerFn } from "@tanstack/react-start";
import { getPetByIdUseCase } from "#/server/composition/pets.container";
import { petIdParamSchema } from "#/shared/schemas/pets/pet-inputs.schema";
import type { PetDetailResponse } from "#/shared/schemas/pets/pet-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const getPetByIdFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.validator(petIdParamSchema)
	.handler(async ({ data }): Promise<PetDetailResponse> => {
		return getPetByIdUseCase.execute({ petId: data.petId });
	});
