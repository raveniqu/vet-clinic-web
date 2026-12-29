import { createServerFn } from "@tanstack/react-start";
import { createServiceCatalogUseCase } from "#/server/composition/core.container";
import { createServiceCatalogInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import type { CreatedServiceCatalogResponseDto } from "#/shared/schemas/core/core-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const createServiceCatalogFn = createServerFn({ method: "POST" })
	.middleware([apiContextMiddleware])
	.validator(createServiceCatalogInputSchema)
	.handler(async ({ data }): Promise<CreatedServiceCatalogResponseDto> => {
		return createServiceCatalogUseCase.execute({ payload: data });
	});
