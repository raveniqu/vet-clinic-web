import { queryOptions } from "@tanstack/react-query";
import { listGeoDistrictsFn } from "#/server-functions/core/list-geo-districts.fn";
import type { GeoDistrictsQueryInput } from "#/shared/schemas/core/core-inputs.schema";
import { coreKeys } from "../keys";

export function listGeoDistrictsQuery(params: GeoDistrictsQueryInput) {
	return queryOptions({
		queryKey: coreKeys.geoDistricts(params),
		queryFn: () => listGeoDistrictsFn({ data: params }),
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: Number.POSITIVE_INFINITY,
	});
}
