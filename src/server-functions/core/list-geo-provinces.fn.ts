import { createServerFn } from "@tanstack/react-start";
import { listGeoProvincesUseCase } from "#/server/composition/core.container";
import type { GeoProvinceDto } from "#/shared/schemas/core/core-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const listGeoProvincesFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.handler(async (): Promise<GeoProvinceDto[]> => {
		return listGeoProvincesUseCase.execute();
	});
