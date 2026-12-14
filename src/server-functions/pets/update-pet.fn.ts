import { createServerFn } from "@tanstack/react-start";
import { updatePetUseCase } from "#/server/composition/pets.container";
import { updatePetInputSchema } from "#/shared/schemas/pets/pet-inputs.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const updatePetFn = createServerFn({ method: "POST" })
	.middleware([apiContextMiddleware])
	.validator(updatePetInputSchema)
	.handler(async ({ data }): Promise<void> => {
		await updatePetUseCase.execute({ payload: data });
	});
