import { createServerFn } from "@tanstack/react-start";
import { updateClinicBusinessHoursUseCase } from "#/server/composition/core.container";
import { updateClinicBusinessHoursInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const updateClinicBusinessHoursFn = createServerFn({ method: "POST" })
	.middleware([apiContextMiddleware])
	.validator(updateClinicBusinessHoursInputSchema)
	.handler(async ({ data }): Promise<void> => {
		await updateClinicBusinessHoursUseCase.execute({ payload: data });
	});
