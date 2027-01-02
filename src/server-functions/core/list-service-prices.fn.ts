import { createServerFn } from "@tanstack/react-start";
import { listServicePricesUseCase } from "#/server/composition/core.container";
import type { ServicePriceDto } from "#/shared/schemas/core/core-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const listServicePricesFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.handler(async (): Promise<ServicePriceDto[]> => {
		return listServicePricesUseCase.execute();
	});
