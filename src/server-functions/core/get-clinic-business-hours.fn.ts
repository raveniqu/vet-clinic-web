import { createServerFn } from "@tanstack/react-start";
import { getClinicBusinessHoursUseCase } from "#/server/composition/core.container";
import type { ClinicBusinessHourDto } from "#/shared/schemas/core/core-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const getClinicBusinessHoursFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.handler(async (): Promise<ClinicBusinessHourDto[]> => {
		return getClinicBusinessHoursUseCase.execute();
	});
