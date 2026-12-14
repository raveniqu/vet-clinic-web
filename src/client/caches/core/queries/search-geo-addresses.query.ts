import { queryOptions } from "@tanstack/react-query";
import { searchGeoAddressesFn } from "#/server-functions/core/search-geo-addresses.fn";
import type { GeoAddressSearchInput } from "#/shared/schemas/core/core-inputs.schema";
import { coreKeys } from "../keys";

export function searchGeoAddressesQuery(params: GeoAddressSearchInput) {
	return queryOptions({
		queryKey: coreKeys.geoAddressSearch(params),
		queryFn: () => searchGeoAddressesFn({ data: params }),
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: Number.POSITIVE_INFINITY,
	});
}
