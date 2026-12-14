import { createServerFn } from "@tanstack/react-start";
import { deletePetUseCase } from "#/server/composition/pets.container";
import { petIdParamSchema } from "#/shared/schemas/pets/pet-inputs.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const deletePetFn = createServerFn({ method: "POST" })
	.middleware([apiContextMiddleware])
	.validator(petIdParamSchema)
	.handler(async ({ data }): Promise<void> => {
		await deletePetUseCase.execute({ petId: data.petId });
	});
