import { createServerFn } from "@tanstack/react-start";
import { listPetSpeciesUseCase } from "#/server/composition/pets.container";
import type { PetSpeciesListResponse } from "#/shared/schemas/pets/pet-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const listPetSpeciesFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.handler(async (): Promise<PetSpeciesListResponse> => {
		return listPetSpeciesUseCase.execute();
	});
