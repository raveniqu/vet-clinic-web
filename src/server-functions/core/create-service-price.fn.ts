import { createServerFn } from "@tanstack/react-start";
import { createServicePriceUseCase } from "#/server/composition/core.container";
import { createServicePriceInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import type { CreatedIdResponseDto } from "#/shared/schemas/core/core-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const createServicePriceFn = createServerFn({ method: "POST" })
	.middleware([apiContextMiddleware])
	.validator(createServicePriceInputSchema)
	.handler(async ({ data }): Promise<CreatedIdResponseDto> => {
		return createServicePriceUseCase.execute({ payload: data });
	});
