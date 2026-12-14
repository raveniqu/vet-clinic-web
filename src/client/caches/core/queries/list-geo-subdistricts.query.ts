import { queryOptions } from "@tanstack/react-query";
import { listGeoSubdistrictsFn } from "#/server-functions/core/list-geo-subdistricts.fn";
import type { GeoSubdistrictsQueryInput } from "#/shared/schemas/core/core-inputs.schema";
import { coreKeys } from "../keys";

export function listGeoSubdistrictsQuery(params: GeoSubdistrictsQueryInput) {
	return queryOptions({
		queryKey: coreKeys.geoSubdistricts(params),
		queryFn: () => listGeoSubdistrictsFn({ data: params }),
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: Number.POSITIVE_INFINITY,
	});
}
