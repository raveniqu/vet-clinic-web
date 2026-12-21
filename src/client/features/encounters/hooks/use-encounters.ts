import type { QueryClient } from "@tanstack/react-query";
import {
	keepPreviousData,
	useInfiniteQuery,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { useMemo } from "react";
import { useCancelEncounterMutation } from "#/client/caches/encounters/mutates/cancel-encounter.mutate";
import { useCreateDirectEmergencyEncounterMutation } from "#/client/caches/encounters/mutates/create-direct-emergency-encounter.mutate";
import { useReceiveEncounterFromQueueMutation } from "#/client/caches/encounters/mutates/receive-encounter-from-queue.mutate";
import { getEncounterDocumentsQuery } from "#/client/caches/encounters/queries/get-encounter-documents.query";
import {
	getEncountersInfiniteQuery,
	getEncountersQuery,
} from "#/client/caches/encounters/queries/get-encounters.query";
import { getEncountersSummaryQuery } from "#/client/caches/encounters/queries/get-encounters-summary.query";
import { petsKeys } from "#/client/caches/pets/keys";
import { isSyntheticMockPet } from "#/client/shared/helpers/mock-patient-guard.helper";
import {
	formatPetOwnerDisplayName,
	formatSpeciesDisplayLabel,
} from "#/client/shared/helpers/pet-display.helper";
import type { EncounterListQueryInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { EncounterListItemDto } from "#/shared/schemas/encounters/encounter-responses.schema";
import type {
	PetDetailResponse,
	PetListItem,
} from "#/shared/schemas/pets/pet-responses.schema";
import {
	petDetailResponseSchema,
	petListResponseSchema,
} from "#/shared/schemas/pets/pet-responses.schema";

function buildRealPetOverlayMaps(queryClient: QueryClient): {
	readonly listPetsById: Map<number, PetListItem>;
	readonly detailPetsById: Map<number, PetDetailResponse>;
} {
	const listPetsById = new Map<number, PetListItem>();
	const detailPetsById = new Map<number, PetDetailResponse>();

	const cachedListQueries = queryClient.getQueriesData<unknown>({
		queryKey: petsKeys.lists(),
	});
	for (const [, value] of cachedListQueries) {
		const singlePage = petListResponseSchema.safeParse(value);
		if (singlePage.success) {
			for (const pet of singlePage.data.data) {
				listPetsById.set(pet.petId, pet);
			}
			continue;
		}
		if (
			value &&
			typeof value === "object" &&
			"pages" in value &&
			Array.isArray(value.pages)
		) {
			for (const page of value.pages) {
				const parsedPage = petListResponseSchema.safeParse(page);
				if (!parsedPage.success) continue;
				for (const pet of parsedPage.data.data) {
					listPetsById.set(pet.petId, pet);
				}
			}
		}
	}

	const cachedDetailQueries = queryClient.getQueriesData<unknown>({
		queryKey: petsKeys.details(),
	});
	for (const [, value] of cachedDetailQueries) {
		const parsedDetail = petDetailResponseSchema.safeParse(value);
		if (parsedDetail.success) {
			detailPetsById.set(parsedDetail.data.petId, parsedDetail.data);
		}
	}

	return { listPetsById, detailPetsById };
}

function overlayEncountersWithRealPetCache(
	items: readonly EncounterListItemDto[],
	queryClient: QueryClient,
): EncounterListItemDto[] {
	if (items.length === 0) return [];
	const { listPetsById, detailPetsById } = buildRealPetOverlayMaps(queryClient);

	return items.map((item) => {
		if (isSyntheticMockPet({ petId: item.petId, petCode: item.petCode })) {
			return item;
		}

		const detail = detailPetsById.get(item.petId);
		if (detail) {
			const ownerDisplayName = formatPetOwnerDisplayName(detail.owner);
			return {
				...item,
				petName: detail.petName,
				speciesName: formatSpeciesDisplayLabel(detail.speciesCode),
				breedName: detail.breedCode ?? item.breedName,
				petStatus: detail.status,
				ownerName: ownerDisplayName,
				ownerCode: detail.owner.ownerCode,
				ownerPhone: detail.owner.phoneNumber,
				ownerIsJuristic: detail.owner.ownerType === "JURISTIC",
			};
		}

		const listed = listPetsById.get(item.petId);
		if (listed) {
			return {
				...item,
				petName: listed.petName,
				speciesName: formatSpeciesDisplayLabel(listed.speciesCode),
				breedName: listed.breedCode ?? item.breedName,
				petStatus: listed.status,
				ownerName: formatPetOwnerDisplayName(listed.owner),
				ownerPhone: listed.owner.phoneNumber,
			};
		}

		return item;
	});
}

export function useEncountersSummary() {
	return useQuery(getEncountersSummaryQuery());
}

export function useEncountersList(params: EncounterListQueryInput) {
	const queryClient = useQueryClient();
	const query = useQuery({
		...getEncountersQuery(params),
		placeholderData: keepPreviousData,
	});

	const overlaidData = useMemo(() => {
		if (!query.data) return undefined;
		return {
			...query.data,
			data: overlayEncountersWithRealPetCache(query.data.data, queryClient),
		};
	}, [query.data, queryClient]);

	return {
		...query,
		data: overlaidData,
	};
}

export function useEncountersInfinite(
	params: Omit<EncounterListQueryInput, "page">,
) {
	const queryClient = useQueryClient();
	const query = useInfiniteQuery(getEncountersInfiniteQuery(params));

	const overlaidItems = useMemo(() => {
		const rawItems = query.data?.pages.flatMap((page) => page.data) ?? [];
		return overlayEncountersWithRealPetCache(rawItems, queryClient);
	}, [query.data?.pages, queryClient]);

	return {
		...query,
		items: overlaidItems,
	};
}

export function useEncounterDocuments(encounterId: number | null) {
	return useQuery({
		...getEncounterDocumentsQuery(encounterId ?? 0),
		enabled: encounterId !== null && encounterId > 0,
	});
}

export function useEncounterActions() {
	const receiveFromQueueMutation = useReceiveEncounterFromQueueMutation();
	const createDirectEmergencyMutation =
		useCreateDirectEmergencyEncounterMutation();
	const cancelEncounterMutation = useCancelEncounterMutation();

	return {
		receiveEncounterFromQueue: receiveFromQueueMutation.mutateAsync,
		isReceivingFromQueue: receiveFromQueueMutation.isPending,
		createDirectEmergencyEncounter: createDirectEmergencyMutation.mutateAsync,
		isCreatingDirectEmergency: createDirectEmergencyMutation.isPending,
		cancelEncounter: cancelEncounterMutation.mutateAsync,
		isCancellingEncounter: cancelEncounterMutation.isPending,
	};
}
