import { usePetsStatisticsQuery } from "./use-pets";

export function usePetsStatistics() {
	const query = usePetsStatisticsQuery();

	return {
		totalPets: query.data?.totalPets ?? 0,
		totalDogs: query.data?.totalDogs ?? 0,
		totalCats: query.data?.totalCats ?? 0,
		isPending: query.isPending,
		isError: query.isError,
	};
}
