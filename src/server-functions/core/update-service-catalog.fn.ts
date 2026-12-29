import { createServerFn } from "@tanstack/react-start";
import { updateServiceCatalogUseCase } from "#/server/composition/core.container";
import { updateServiceCatalogInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const updateServiceCatalogFn = createServerFn({ method: "POST" })
	.middleware([apiContextMiddleware])
	.validator(updateServiceCatalogInputSchema)
	.handler(async ({ data }): Promise<void> => {
		await updateServiceCatalogUseCase.execute({ payload: data });
	});
