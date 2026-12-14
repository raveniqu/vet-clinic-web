import { createServerFn } from "@tanstack/react-start";
import { listGeoSubdistrictsUseCase } from "#/server/composition/core.container";
import { geoSubdistrictsQueryInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import type { GeoSubdistrictItemDto } from "#/shared/schemas/core/core-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const listGeoSubdistrictsFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.validator(geoSubdistrictsQueryInputSchema)
	.handler(async ({ data }): Promise<GeoSubdistrictItemDto[]> => {
		return listGeoSubdistrictsUseCase.execute({ payload: data });
	});
