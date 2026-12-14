import { createServerFn } from "@tanstack/react-start";
import { listGeoDistrictsUseCase } from "#/server/composition/core.container";
import { geoDistrictsQueryInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import type { GeoDistrictItemDto } from "#/shared/schemas/core/core-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const listGeoDistrictsFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.validator(geoDistrictsQueryInputSchema)
	.handler(async ({ data }): Promise<GeoDistrictItemDto[]> => {
		return listGeoDistrictsUseCase.execute({ payload: data });
	});
