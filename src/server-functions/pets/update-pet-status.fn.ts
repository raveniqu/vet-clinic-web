import { createServerFn } from "@tanstack/react-start";
import { updatePetStatusUseCase } from "#/server/composition/pets.container";
import { patchPetStatusInputSchema } from "#/shared/schemas/pets/pet-inputs.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const updatePetStatusFn = createServerFn({ method: "POST" })
	.middleware([apiContextMiddleware])
	.validator(patchPetStatusInputSchema)
	.handler(async ({ data }): Promise<void> => {
		await updatePetStatusUseCase.execute({ payload: data });
	});
