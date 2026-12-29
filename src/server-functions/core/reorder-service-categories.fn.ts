import { createServerFn } from "@tanstack/react-start";
import { reorderServiceCategoriesUseCase } from "#/server/composition/core.container";
import { reorderServiceCategoriesInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const reorderServiceCategoriesFn = createServerFn({ method: "POST" })
	.middleware([apiContextMiddleware])
	.validator(reorderServiceCategoriesInputSchema)
	.handler(async ({ data }): Promise<void> => {
		await reorderServiceCategoriesUseCase.execute({ payload: data });
	});
