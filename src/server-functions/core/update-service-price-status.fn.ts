import { createServerFn } from "@tanstack/react-start";
import { updateServicePriceStatusUseCase } from "#/server/composition/core.container";
import { updateServicePriceStatusInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const updateServicePriceStatusFn = createServerFn({ method: "POST" })
	.middleware([apiContextMiddleware])
	.validator(updateServicePriceStatusInputSchema)
	.handler(async ({ data }): Promise<void> => {
		await updateServicePriceStatusUseCase.execute({ payload: data });
	});
