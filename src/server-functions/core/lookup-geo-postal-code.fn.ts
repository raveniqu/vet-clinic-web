import { createServerFn } from "@tanstack/react-start";
import { lookupGeoPostalCodeUseCase } from "#/server/composition/core.container";
import { geoPostalLookupInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import type { GeoPostalLookupResultDto } from "#/shared/schemas/core/core-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const lookupGeoPostalCodeFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.validator(geoPostalLookupInputSchema)
	.handler(async ({ data }): Promise<GeoPostalLookupResultDto> => {
		return lookupGeoPostalCodeUseCase.execute({ payload: data });
	});
