import { createServerFn } from "@tanstack/react-start";
import { listServiceCategoriesUseCase } from "#/server/composition/core.container";
import type { ServiceCategoryTreeNodeDto } from "#/shared/schemas/core/core-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const listServiceCategoriesFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.handler(async (): Promise<ServiceCategoryTreeNodeDto[]> => {
		return listServiceCategoriesUseCase.execute();
	});
