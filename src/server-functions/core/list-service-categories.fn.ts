import { createServerFn } from "@tanstack/react-start";
import { listServiceCategoriesUseCase } from "#/server/composition/core.container";
import { listServiceCategoriesQueryInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import type { ServiceCategoryDto } from "#/shared/schemas/core/core-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const listServiceCategoriesFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.validator(listServiceCategoriesQueryInputSchema.optional())
	.handler(async ({ data }): Promise<ServiceCategoryDto[]> => {
		return listServiceCategoriesUseCase.execute({ query: data });
	});
