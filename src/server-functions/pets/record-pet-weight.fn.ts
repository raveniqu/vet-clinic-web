import { createServerFn } from "@tanstack/react-start";
import { recordPetWeightUseCase } from "#/server/composition/pets.container";
import type { CreatedPetResourceResponse } from "#/shared/schemas/pets.schema";
import { recordPetWeightInputSchema } from "#/shared/schemas/pets.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const recordPetWeightFn = createServerFn({ method: "POST" })
	.middleware([apiContextMiddleware])
	.validator(recordPetWeightInputSchema)
	.handler(async ({ data }): Promise<CreatedPetResourceResponse> => {
		return recordPetWeightUseCase.execute({ payload: data });
	});
