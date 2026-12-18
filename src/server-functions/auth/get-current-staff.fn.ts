import { createServerFn } from "@tanstack/react-start";
import { getCurrentStaffUseCase } from "#/server/composition/auth.container";
import type { CurrentStaffResponse } from "#/shared/schemas/auth/auth-responses.schema";
import { publicApiContextMiddleware } from "../middlewares/api-context.middleware";

export const getCurrentStaffFn = createServerFn({ method: "GET" })
	.middleware([publicApiContextMiddleware])
	.handler(async (): Promise<CurrentStaffResponse> => {
		return getCurrentStaffUseCase.execute();
	});
