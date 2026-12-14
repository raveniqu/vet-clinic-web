import { createServerFn } from "@tanstack/react-start";
import { listPetsUseCase } from "#/server/composition/pets.container";
import { petsSearchParamsSchema } from "#/shared/schemas/pets/pet-inputs.schema";
import type { PetListResponse } from "#/shared/schemas/pets/pet-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const listPetsFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.validator(petsSearchParamsSchema)
	.handler(async ({ data }): Promise<PetListResponse> => {
		return listPetsUseCase.execute({ payload: data });
	});
