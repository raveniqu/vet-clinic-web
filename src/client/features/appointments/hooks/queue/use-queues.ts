import {
	keepPreviousData,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getOwnersQuery } from "#/client/caches/owners/queries/get-owners.query";
import { getPetByIdQuery } from "#/client/caches/pets/queries/get-pet-by-id.query";
import { getPetsQuery } from "#/client/caches/pets/queries/get-pets.query";
import { useCheckInAppointmentMutation } from "#/client/caches/queues/mutates/check-in-appointment.mutate";
import { useCompleteEmergencyProfileMutation } from "#/client/caches/queues/mutates/complete-emergency-profile.mutate";
import { useCreateEmergencyWalkInMutation } from "#/client/caches/queues/mutates/create-emergency-walk-in.mutate";
import { useCreateWalkInQueueMutation } from "#/client/caches/queues/mutates/create-walk-in-queue.mutate";
import { useMarkAppointmentNoShowMutation } from "#/client/caches/queues/mutates/mark-appointment-no-show.mutate";
import { useTransitionQueueStatusMutation } from "#/client/caches/queues/mutates/transition-queue-status.mutate";
import { useUpdateQueueEntryMutation } from "#/client/caches/queues/mutates/update-queue-entry.mutate";
import { getQueueBoardQuery } from "#/client/caches/queues/queries/get-queue-board.query";
import { isSyntheticMockPet } from "#/client/features/appointments/helpers/mock-patient-guard.helper";
import {
	computeVetWorkloads,
	formatQueueNumber,
	sortQueueEntries,
} from "#/client/features/appointments/helpers/queue/queue-status.helper";
import {
	buildBangkokIsoDateTime,
	getBangkokMinuteOfDay,
} from "#/client/shared/helpers/bangkok-time.helper";
import { useDebouncedValue } from "#/client/shared/hooks/use-debounced-value";
import type { OwnerListItem } from "#/shared/schemas/owners/owner-responses.schema";
import type {
	PetDetailResponse,
	PetListItem,
} from "#/shared/schemas/pets/pet-responses.schema";
import type {
	QueueEmergencyClientRecordDto,
	QueueEntryDto,
	QueueTodayAppointmentDto,
	QueueVetSummaryDto,
} from "#/shared/schemas/queues/queue-responses.schema";

export function useQueueBoardData() {
	const boardQuery = useQuery(getQueueBoardQuery());
	const board = boardQuery.data;

	const simulatedNowIso = useMemo(
		() =>
			buildBangkokIsoDateTime(
				board.referenceTodayIso,
				getBangkokMinuteOfDay(new Date().toISOString()),
			),
		[board.referenceTodayIso],
	);

	const vetsById = useMemo(() => {
		const map = new Map<number, QueueVetSummaryDto>();
		for (const vet of board.vets) {
			map.set(vet.employeeId, vet);
		}
		return map;
	}, [board.vets]);

	const getVetDisplayName = useCallback(
		(veterinarianId: number | null): string => {
			if (veterinarianId === null) return "ยังไม่ระบุหมอ";
			return vetsById.get(veterinarianId)?.shortName ?? "สัตวแพทย์";
		},
		[vetsById],
	);

	const sortedQueueEntries = useMemo(
		() => sortQueueEntries(board.queueEntries),
		[board.queueEntries],
	);

	const nextSequenceNumber = useMemo(
		() =>
			board.queueEntries.reduce(
				(max, entry) => Math.max(max, entry.sequenceNumber),
				0,
			) + 1,
		[board.queueEntries],
	);

	const nextQueueNumber = useMemo(
		() => formatQueueNumber(nextSequenceNumber),
		[nextSequenceNumber],
	);

	const pendingCheckInCount = useMemo(
		() =>
			board.todayAppointments.filter(
				(apt) =>
					apt.bookingStatus === "PENDING_CONFIRMATION" ||
					apt.bookingStatus === "CONFIRMED",
			).length,
		[board.todayAppointments],
	);

	const vetWorkloads = useMemo(
		() => computeVetWorkloads(board.vets, board.queueEntries),
		[board.queueEntries, board.vets],
	);

	const activeQueueByPetId = useMemo(() => {
		const map = new Map<number, QueueEntryDto>();
		for (const entry of board.queueEntries) {
			if (
				entry.queueStatus !== "COMPLETED" &&
				entry.queueStatus !== "CANCELLED"
			) {
				map.set(entry.petId, entry);
			}
		}
		return map;
	}, [board.queueEntries]);

	const pendingAppointmentByPetId = useMemo(() => {
		const map = new Map<number, QueueTodayAppointmentDto>();
		for (const apt of board.todayAppointments) {
			if (
				apt.bookingStatus === "PENDING_CONFIRMATION" ||
				apt.bookingStatus === "CONFIRMED"
			) {
				map.set(apt.petId, apt);
			}
		}
		return map;
	}, [board.todayAppointments]);

	const emergencyClientsByPetId = useMemo(() => {
		const map = new Map<number, QueueEmergencyClientRecordDto>();
		for (const client of board.emergencyClients) {
			map.set(client.petId, client);
		}
		return map;
	}, [board.emergencyClients]);

	const queueEntriesById = useMemo(() => {
		const map = new Map<number, QueueEntryDto>();
		for (const entry of board.queueEntries) {
			map.set(entry.queueEntryId, entry);
		}
		return map;
	}, [board.queueEntries]);

	return {
		board,
		referenceTodayIso: board.referenceTodayIso,
		simulatedNowIso,
		vets: board.vets,
		vetsById,
		vetWorkloads,
		getVetDisplayName,
		queueEntries: board.queueEntries,
		sortedQueueEntries,
		queueEntriesById,
		todayAppointments: board.todayAppointments,
		emergencyClients: board.emergencyClients,
		emergencyClientsByPetId,
		activeQueueByPetId,
		pendingAppointmentByPetId,
		pendingCheckInCount,
		nextSequenceNumber,
		nextQueueNumber,
	};
}

export function useWalkInClientDirectory(
	enabled: boolean,
	externalSearchQuery?: string,
) {
	const queryClient = useQueryClient();
	const [internalSearchQuery, setInternalSearchQuery] = useState("");
	const activeSearchQuery = externalSearchQuery ?? internalSearchQuery;
	const debouncedSearch = useDebouncedValue(activeSearchQuery.trim(), 300);
	const normalizedSearch =
		debouncedSearch.length > 0 ? debouncedSearch : undefined;

	useEffect(() => {
		if (!enabled) {
			setInternalSearchQuery("");
		}
	}, [enabled]);

	const ownersQuery = useQuery({
		...getOwnersQuery({
			page: 1,
			limit: 100,
			sort: "created_at:desc",
			search: normalizedSearch,
		}),
		enabled,
		placeholderData: keepPreviousData,
	});

	const petsQuery = useQuery({
		...getPetsQuery({
			page: 1,
			limit: 100,
			sort: "id:desc",
			search: normalizedSearch,
		}),
		enabled,
		placeholderData: keepPreviousData,
	});

	const owners = useMemo<readonly OwnerListItem[]>(
		() => ownersQuery.data?.data ?? [],
		[ownersQuery.data?.data],
	);

	const pets = useMemo<readonly PetListItem[]>(
		() => petsQuery.data?.data ?? [],
		[petsQuery.data?.data],
	);

	const ownersById = useMemo(() => {
		const map = new Map<number, OwnerListItem>();
		for (const owner of owners) {
			map.set(owner.ownerId, owner);
		}
		return map;
	}, [owners]);

	const petsById = useMemo(() => {
		const map = new Map<number, PetListItem>();
		for (const pet of pets) {
			map.set(pet.petId, pet);
		}
		return map;
	}, [pets]);

	const fetchPetDetailOrNull = useCallback(
		async (petId: number): Promise<PetDetailResponse | null> => {
			if (petId <= 0 || isSyntheticMockPet({ petId })) {
				return null;
			}
			try {
				return await queryClient.fetchQuery(getPetByIdQuery(petId));
			} catch {
				return null;
			}
		},
		[queryClient],
	);

	const refetchDirectory = useCallback(async () => {
		await Promise.all([ownersQuery.refetch(), petsQuery.refetch()]);
	}, [ownersQuery, petsQuery]);

	return {
		owners,
		pets,
		ownersById,
		petsById,
		searchQuery: activeSearchQuery,
		setSearchQuery: setInternalSearchQuery,
		isLoading: ownersQuery.isPending || petsQuery.isPending,
		isFetching: ownersQuery.isFetching || petsQuery.isFetching,
		isError: ownersQuery.isError || petsQuery.isError,
		fetchPetDetailOrNull,
		refetchDirectory,
	};
}

export interface UseQueueActionsOptions {
	readonly suppressCompleteProfileToast?: boolean;
}

export function useQueueActions(options?: UseQueueActionsOptions) {
	const createWalkInMutation = useCreateWalkInQueueMutation();
	const createEmergencyWalkInMutation = useCreateEmergencyWalkInMutation();
	const completeEmergencyProfileMutation = useCompleteEmergencyProfileMutation({
		suppressSuccessToast: options?.suppressCompleteProfileToast,
	});
	const checkInMutation = useCheckInAppointmentMutation();
	const markNoShowMutation = useMarkAppointmentNoShowMutation();
	const transitionMutation = useTransitionQueueStatusMutation();
	const updateEntryMutation = useUpdateQueueEntryMutation();

	return {
		createWalkInQueue: createWalkInMutation.mutateAsync,
		isCreatingWalkIn: createWalkInMutation.isPending,
		createEmergencyWalkIn: createEmergencyWalkInMutation.mutateAsync,
		isCreatingEmergencyWalkIn: createEmergencyWalkInMutation.isPending,
		completeEmergencyProfile: completeEmergencyProfileMutation.mutateAsync,
		isCompletingEmergencyProfile: completeEmergencyProfileMutation.isPending,
		checkInAppointment: checkInMutation.mutateAsync,
		isCheckingIn: checkInMutation.isPending,
		markAppointmentNoShow: markNoShowMutation.mutateAsync,
		isMarkingNoShow: markNoShowMutation.isPending,
		transitionQueueStatus: transitionMutation.mutateAsync,
		isTransitioningStatus: transitionMutation.isPending,
		updateQueueEntry: updateEntryMutation.mutateAsync,
		isUpdatingEntry: updateEntryMutation.isPending,
	};
}
