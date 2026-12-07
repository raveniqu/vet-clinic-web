import { useQuery } from "@tanstack/react-query";
import { getPetsStatisticsQuery } from "#/client/caches/pets/queries/get-pets-statistics.query";

export function usePetsStatistics() {
	const query = useQuery(getPetsStatisticsQuery());

	return {
		totalPets: query.data?.totalPets ?? 0,
		totalDogs: query.data?.totalDogs ?? 0,
		totalCats: query.data?.totalCats ?? 0,
		isPending: query.isPending,
		isError: query.isError,
	};
}
