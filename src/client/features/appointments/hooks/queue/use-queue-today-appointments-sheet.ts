import { useCallback, useEffect, useMemo, useState } from "react";
import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import type { QueueTodayAppointmentTab } from "#/client/features/appointments/models/queue/queue-board.model";
import type { QueueTodayAppointmentDto } from "#/shared/schemas/queues/queue-responses.schema";
import { useQueueBoardData } from "./use-queues";

function categorizeAppointmentTab(
	apt: QueueTodayAppointmentDto,
): QueueTodayAppointmentTab {
	if (
		apt.bookingStatus === "PENDING_CONFIRMATION" ||
		apt.bookingStatus === "CONFIRMED"
	) {
		return "PENDING_CHECK_IN";
	}
	if (
		apt.bookingStatus === "CHECKED_IN" ||
		apt.bookingStatus === "IN_SERVICE"
	) {
		return "CHECKED_IN";
	}
	return "OTHER";
}

function matchesAppointmentSearch(
	apt: QueueTodayAppointmentDto,
	query: string,
): boolean {
	if (!query) return true;
	return [
		apt.appointmentNumber,
		apt.petName,
		apt.petCode,
		apt.ownerName,
		apt.ownerPhone,
		apt.appointmentReason,
		apt.linkedQueueNumber ?? "",
	].some((field) => field.toLowerCase().includes(query));
}

export function useQueueTodayAppointmentsSheet() {
	const { todaySheetOpen, setTodaySheetOpen, closeTodaySheet } =
		useQueueOverlayContext();
	const { todayAppointments } = useQueueBoardData();

	const [searchQuery, setSearchQuery] = useState("");
	const [activeTab, setActiveTab] =
		useState<QueueTodayAppointmentTab>("PENDING_CHECK_IN");

	useEffect(() => {
		if (!todaySheetOpen) {
			setSearchQuery("");
			setActiveTab("PENDING_CHECK_IN");
		}
	}, [todaySheetOpen]);

	const sortedAppointments = useMemo(
		() =>
			[...todayAppointments].sort(
				(a, b) =>
					new Date(a.scheduledStartAt).getTime() -
					new Date(b.scheduledStartAt).getTime(),
			),
		[todayAppointments],
	);

	const grouped = useMemo(() => {
		const normalizedQuery = searchQuery.trim().toLowerCase();
		const byTab: Record<QueueTodayAppointmentTab, QueueTodayAppointmentDto[]> =
			{
				PENDING_CHECK_IN: [],
				CHECKED_IN: [],
				OTHER: [],
			};

		for (const apt of sortedAppointments) {
			if (!matchesAppointmentSearch(apt, normalizedQuery)) continue;
			byTab[categorizeAppointmentTab(apt)].push(apt);
		}
		return byTab;
	}, [searchQuery, sortedAppointments]);

	const counts = useMemo(
		() => ({
			PENDING_CHECK_IN: grouped.PENDING_CHECK_IN.length,
			CHECKED_IN: grouped.CHECKED_IN.length,
			OTHER: grouped.OTHER.length,
			total:
				grouped.PENDING_CHECK_IN.length +
				grouped.CHECKED_IN.length +
				grouped.OTHER.length,
		}),
		[grouped],
	);

	const handleTabChange = useCallback((nextValue: string) => {
		if (
			nextValue === "PENDING_CHECK_IN" ||
			nextValue === "CHECKED_IN" ||
			nextValue === "OTHER"
		) {
			setActiveTab(nextValue);
		}
	}, []);

	return {
		open: todaySheetOpen,
		onOpenChange: setTodaySheetOpen,
		closeTodaySheet,
		searchQuery,
		setSearchQuery,
		activeTab,
		handleTabChange,
		counts,
		visibleAppointments: grouped[activeTab],
	};
}
