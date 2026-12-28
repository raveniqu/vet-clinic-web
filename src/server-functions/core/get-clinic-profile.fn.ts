import { createServerFn } from "@tanstack/react-start";
import { getClinicProfileUseCase } from "#/server/composition/core.container";
import type { ClinicProfileDto } from "#/shared/schemas/core/core-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const getClinicProfileFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.handler(async (): Promise<ClinicProfileDto> => {
		return getClinicProfileUseCase.execute();
	});
