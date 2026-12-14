import { queryOptions } from "@tanstack/react-query";
import { lookupGeoPostalCodeFn } from "#/server-functions/core/lookup-geo-postal-code.fn";
import type { GeoPostalLookupInput } from "#/shared/schemas/core/core-inputs.schema";
import { coreKeys } from "../keys";

export function lookupGeoPostalCodeQuery(params: GeoPostalLookupInput) {
	return queryOptions({
		queryKey: coreKeys.geoPostalLookup(params),
		queryFn: () => lookupGeoPostalCodeFn({ data: params }),
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: Number.POSITIVE_INFINITY,
	});
}
