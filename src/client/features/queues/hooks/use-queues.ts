import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useCheckInAppointmentMutation } from "#/client/caches/queues/mutates/check-in-appointment.mutate";
import { useCompleteEmergencyProfileMutation } from "#/client/caches/queues/mutates/complete-emergency-profile.mutate";
import { useCreateEmergencyWalkInMutation } from "#/client/caches/queues/mutates/create-emergency-walk-in.mutate";
import { useCreateWalkInQueueMutation } from "#/client/caches/queues/mutates/create-walk-in-queue.mutate";
import { useMarkAppointmentNoShowMutation } from "#/client/caches/queues/mutates/mark-appointment-no-show.mutate";
import { useTransitionQueueStatusMutation } from "#/client/caches/queues/mutates/transition-queue-status.mutate";
import { useUpdateQueueEntryMutation } from "#/client/caches/queues/mutates/update-queue-entry.mutate";
import { getQueueBoardQuery } from "#/client/caches/queues/queries/get-queue-board.query";
import {
	formatQueueNumber,
	sortQueueEntries,
} from "#/client/features/queues/helpers/queue-status.helper";
import {
	buildBangkokIsoDateTime,
	getBangkokMinuteOfDay,
} from "#/client/shared/helpers/bangkok-time.helper";
import type {
	QueueEmergencyClientRecordDto,
	QueueEntryDto,
	QueueTodayAppointmentDto,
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
