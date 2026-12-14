import { createServerFn } from "@tanstack/react-start";
import { getOwnerByIdUseCase } from "#/server/composition/owners.container";
import { getOwnerByIdInputSchema } from "#/shared/schemas/owners/owner-inputs.schema";
import type { OwnerDetailsResponse } from "#/shared/schemas/owners/owner-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const getOwnerByIdFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.validator(getOwnerByIdInputSchema)
	.handler(async ({ data }): Promise<OwnerDetailsResponse> => {
		return getOwnerByIdUseCase.execute({ ownerId: data.ownerId });
	});
