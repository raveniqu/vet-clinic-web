import { createServerFn } from "@tanstack/react-start";
import { getServiceCatalogByIdUseCase } from "#/server/composition/core.container";
import { getServiceCatalogByIdInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import type { ServiceCatalogItemDto } from "#/shared/schemas/core/core-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const getServiceCatalogByIdFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.validator(getServiceCatalogByIdInputSchema)
	.handler(async ({ data }): Promise<ServiceCatalogItemDto> => {
		return getServiceCatalogByIdUseCase.execute({ payload: data });
	});
