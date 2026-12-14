import {
	keepPreviousData,
	useInfiniteQuery,
	useQuery,
} from "@tanstack/react-query";
import { getPetAllergyRecordsQuery } from "#/client/caches/pets/queries/get-pet-allergy-records.query";
import { getPetBreedsQuery } from "#/client/caches/pets/queries/get-pet-breeds.query";
import { getPetSpeciesQuery } from "#/client/caches/pets/queries/get-pet-species.query";
import { getPetVaccineBookQuery } from "#/client/caches/pets/queries/get-pet-vaccine-book.query";
import {
	getPetsInfiniteQuery,
	getPetsQuery,
} from "#/client/caches/pets/queries/get-pets.query";
import { getPetsStatisticsQuery } from "#/client/caches/pets/queries/get-pets-statistics.query";
import type { PetsSearchParams } from "#/shared/schemas/pets/pet-inputs.schema";

const SUMMARY_QUERY_STALE_TIME_MS = 60_000;

export function usePetsListQuery(
	params: PetsSearchParams,
	options?: { keepPrevious?: boolean },
) {
	return useQuery({
		...getPetsQuery(params),
		placeholderData: options?.keepPrevious ? keepPreviousData : undefined,
	});
}

export function usePetsInfiniteSearchQuery(
	params: Omit<PetsSearchParams, "page">,
	options?: { enabled?: boolean },
) {
	return useInfiniteQuery({
		...getPetsInfiniteQuery(params),
		enabled: options?.enabled,
	});
}

export function usePetsStatisticsQuery() {
	return useQuery({
		...getPetsStatisticsQuery(),
		staleTime: SUMMARY_QUERY_STALE_TIME_MS,
	});
}

export function usePetSpeciesQuery(options?: { enabled?: boolean }) {
	return useQuery({
		...getPetSpeciesQuery(),
		enabled: options?.enabled,
	});
}

export function usePetBreedsQuery(
	speciesId: number,
	options?: { enabled?: boolean },
) {
	return useQuery({
		...getPetBreedsQuery(speciesId),
		enabled: options?.enabled ?? speciesId > 0,
	});
}

export function usePetVaccineBookQuery(petId: number) {
	return useQuery({
		...getPetVaccineBookQuery(petId),
	});
}

export function usePetAllergyRecordsQuery(petId: number) {
	return useQuery({
		...getPetAllergyRecordsQuery(petId),
	});
}
