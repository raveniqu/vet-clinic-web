import { createServerFn } from "@tanstack/react-start";
import { createServiceCategoryUseCase } from "#/server/composition/core.container";
import { createServiceCategoryInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import type { CreatedIdResponseDto } from "#/shared/schemas/core/core-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const createServiceCategoryFn = createServerFn({ method: "POST" })
	.middleware([apiContextMiddleware])
	.validator(createServiceCategoryInputSchema)
	.handler(async ({ data }): Promise<CreatedIdResponseDto> => {
		return createServiceCategoryUseCase.execute({ payload: data });
	});
