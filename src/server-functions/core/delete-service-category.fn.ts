import { createServerFn } from "@tanstack/react-start";
import { deleteServiceCategoryUseCase } from "#/server/composition/core.container";
import { deleteServiceCategoryInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const deleteServiceCategoryFn = createServerFn({ method: "POST" })
	.middleware([apiContextMiddleware])
	.validator(deleteServiceCategoryInputSchema)
	.handler(async ({ data }): Promise<void> => {
		await deleteServiceCategoryUseCase.execute({ payload: data });
	});
