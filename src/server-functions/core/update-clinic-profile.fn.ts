import { createServerFn } from "@tanstack/react-start";
import { updateClinicProfileUseCase } from "#/server/composition/core.container";
import { updateClinicProfileInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const updateClinicProfileFn = createServerFn({ method: "POST" })
	.middleware([apiContextMiddleware])
	.validator(updateClinicProfileInputSchema)
	.handler(async ({ data }): Promise<void> => {
		await updateClinicProfileUseCase.execute({ payload: data });
	});
