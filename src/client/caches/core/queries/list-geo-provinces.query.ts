import { queryOptions } from "@tanstack/react-query";
import { listGeoProvincesFn } from "#/server-functions/core/list-geo-provinces.fn";
import { coreKeys } from "../keys";

export function listGeoProvincesQuery() {
	return queryOptions({
		queryKey: coreKeys.geoProvinces(),
		queryFn: () => listGeoProvincesFn(),
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: Number.POSITIVE_INFINITY,
	});
}
