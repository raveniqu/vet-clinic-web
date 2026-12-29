import { createServerFn } from "@tanstack/react-start";
import { updateServicePriceUseCase } from "#/server/composition/core.container";
import { updateServicePriceInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const updateServicePriceFn = createServerFn({ method: "POST" })
	.middleware([apiContextMiddleware])
	.validator(updateServicePriceInputSchema)
	.handler(async ({ data }): Promise<void> => {
		await updateServicePriceUseCase.execute({ payload: data });
	});
