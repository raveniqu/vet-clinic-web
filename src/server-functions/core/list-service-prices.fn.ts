import { createServerFn } from "@tanstack/react-start";
import { listServicePricesUseCase } from "#/server/composition/core.container";
import { listServicePricesQueryInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import type { ServicePriceDto } from "#/shared/schemas/core/core-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const listServicePricesFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.validator(listServicePricesQueryInputSchema.optional())
	.handler(async ({ data }): Promise<ServicePriceDto[]> => {
		return listServicePricesUseCase.execute({ query: data });
	});
