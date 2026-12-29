import { createServerFn } from "@tanstack/react-start";
import { updateServiceCategoryUseCase } from "#/server/composition/core.container";
import { updateServiceCategoryInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const updateServiceCategoryFn = createServerFn({ method: "POST" })
	.middleware([apiContextMiddleware])
	.validator(updateServiceCategoryInputSchema)
	.handler(async ({ data }): Promise<void> => {
		await updateServiceCategoryUseCase.execute({ payload: data });
	});
