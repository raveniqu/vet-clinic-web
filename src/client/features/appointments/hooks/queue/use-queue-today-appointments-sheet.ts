import type { ChangeEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
		apt.bookingStatus === "IN_SERVICE" ||
		apt.bookingStatus === "COMPLETED"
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
	const searchInputRef = useRef<HTMLInputElement | null>(null);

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

	const counts = useMemo(() => {
		let pendingCheckIn = 0;
		let checkedIn = 0;
		let other = 0;

		for (const apt of sortedAppointments) {
			const category = categorizeAppointmentTab(apt);
			if (category === "PENDING_CHECK_IN") {
				pendingCheckIn += 1;
			} else if (category === "CHECKED_IN") {
				checkedIn += 1;
			} else {
				other += 1;
			}
		}

		return {
			PENDING_CHECK_IN: pendingCheckIn,
			CHECKED_IN: checkedIn,
			OTHER: other,
		};
	}, [sortedAppointments]);

	const visibleAppointments = useMemo(() => {
		const normalizedQuery = searchQuery.trim().toLowerCase();
		return sortedAppointments.filter((apt) => {
			if (categorizeAppointmentTab(apt) !== activeTab) return false;
			return matchesAppointmentSearch(apt, normalizedQuery);
		});
	}, [activeTab, searchQuery, sortedAppointments]);

	const handleSearchChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setSearchQuery(event.target.value);
		},
		[],
	);

	const clearSearch = useCallback(() => {
		setSearchQuery("");
		searchInputRef.current?.focus();
	}, []);

	const handleTabChange = useCallback((nextValue: unknown) => {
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
		searchInputRef,
		searchQuery,
		hasSearchQuery: searchQuery.trim().length > 0,
		handleSearchChange,
		clearSearch,
		activeTab,
		handleTabChange,
		counts,
		visibleAppointments,
	};
}
