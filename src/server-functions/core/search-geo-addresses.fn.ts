import { createServerFn } from "@tanstack/react-start";
import { searchGeoAddressesUseCase } from "#/server/composition/core.container";
import { geoAddressSearchInputSchema } from "#/shared/schemas/core/core-inputs.schema";
import type { GeoAddressSuggestionDto } from "#/shared/schemas/core/core-responses.schema";
import { apiContextMiddleware } from "../middlewares/api-context.middleware";

export const searchGeoAddressesFn = createServerFn({ method: "GET" })
	.middleware([apiContextMiddleware])
	.validator(geoAddressSearchInputSchema)
	.handler(async ({ data }): Promise<GeoAddressSuggestionDto[]> => {
		return searchGeoAddressesUseCase.execute({ payload: data });
	});
