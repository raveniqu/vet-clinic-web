import { createServerFn } from "@tanstack/react-start";
import { getPetsStatisticsUseCase } from "#/server/composition/pets.container";
import type { PetStatisticsResponse } from "#/shared/schemas/pets/pet-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const getPetsStatisticsFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.handler(async (): Promise<PetStatisticsResponse> => {
		return getPetsStatisticsUseCase.execute();
	});
