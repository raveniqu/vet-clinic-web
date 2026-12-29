import { createServerFn } from "@tanstack/react-start";
import { listServiceCatalogsUseCase } from "#/server/composition/core.container";
import { listServiceCatalogsQueryInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import type { ServiceCatalogItemDto } from "#/shared/schemas/core/core-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const listServiceCatalogsFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.validator(listServiceCatalogsQueryInputSchema.optional())
	.handler(async ({ data }): Promise<ServiceCatalogItemDto[]> => {
		return listServiceCatalogsUseCase.execute({ query: data });
	});
