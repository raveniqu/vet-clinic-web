import { queryOptions } from "@tanstack/react-query";
import { getPetsStatisticsFn } from "#/server-functions/pets/get-pets-statistics.fn";
import { petsKeys } from "../keys";

export function getPetsStatisticsQuery() {
	return queryOptions({
		queryKey: petsKeys.statistics(),
		queryFn: () => getPetsStatisticsFn(),
	});
}
