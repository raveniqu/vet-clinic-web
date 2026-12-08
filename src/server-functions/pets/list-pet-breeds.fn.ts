import { createServerFn } from "@tanstack/react-start";
import { listPetBreedsUseCase } from "#/server/composition/pets.container";
import type { PetBreedListResponse } from "#/shared/schemas/pets.schema";
import { speciesIdParamSchema } from "#/shared/schemas/pets.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const listPetBreedsFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.validator(speciesIdParamSchema)
	.handler(async ({ data }): Promise<PetBreedListResponse> => {
		return listPetBreedsUseCase.execute({ speciesId: data.speciesId });
	});
