import type { ChangeEvent } from "react";
import { useCallback, useMemo, useRef, useState } from "react";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { useQueueBoardContext } from "#/client/features/appointments-old/contexts/queue-board.context";

export type AppointmentDrawerTab = "PENDING_CHECK_IN" | "CHECKED_IN" | "OTHER";

export function useTodayAppointmentsSheet() {
	const {
		todayAppointments,
		isAppointmentsSheetOpen,
		setIsAppointmentsSheetOpen,
	} = useQueueBoardContext();
	const { setActiveTab: setWorkspaceTab, setCalendarMode } =
		useAppointmentsWorkspaceContext();

	const [activeTab, setActiveTab] =
		useState<AppointmentDrawerTab>("PENDING_CHECK_IN");
	const [searchQuery, setSearchQuery] = useState("");
	const searchInputRef = useRef<HTMLInputElement>(null);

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
		for (const item of sortedAppointments) {
			if (
				item.bookingStatus === "PENDING_CONFIRMATION" ||
				item.bookingStatus === "CONFIRMED"
			) {
				pendingCheckIn += 1;
			} else if (
				item.bookingStatus === "CHECKED_IN" ||
				item.bookingStatus === "IN_SERVICE" ||
				item.bookingStatus === "COMPLETED"
			) {
				checkedIn += 1;
			} else {
				other += 1;
			}
		}
		return { pendingCheckIn, checkedIn, other };
	}, [sortedAppointments]);

	const visibleAppointments = useMemo(() => {
		const normalized = searchQuery.trim().toLowerCase();
		return sortedAppointments.filter((item) => {
			const matchesTab =
				activeTab === "PENDING_CHECK_IN"
					? item.bookingStatus === "PENDING_CONFIRMATION" ||
						item.bookingStatus === "CONFIRMED"
					: activeTab === "CHECKED_IN"
						? item.bookingStatus === "CHECKED_IN" ||
							item.bookingStatus === "IN_SERVICE" ||
							item.bookingStatus === "COMPLETED"
						: item.bookingStatus === "NO_SHOW" ||
							item.bookingStatus === "CANCELLED" ||
							item.bookingStatus === "RESCHEDULED";

			if (!matchesTab) return false;
			if (!normalized) return true;

			const haystack = [
				item.appointmentNumber,
				item.petName,
				item.ownerName,
				item.ownerContact,
				item.appointmentReason,
			]
				.join(" ")
				.toLowerCase();
			return haystack.includes(normalized);
		});
	}, [activeTab, searchQuery, sortedAppointments]);

	const handleTabChange = useCallback((value: string) => {
		if (
			value === "PENDING_CHECK_IN" ||
			value === "CHECKED_IN" ||
			value === "OTHER"
		) {
			setActiveTab(value);
		}
	}, []);

	const handleOpenFullCalendar = useCallback(() => {
		setIsAppointmentsSheetOpen(false);
		setCalendarMode("day");
		setWorkspaceTab("calendar");
	}, [setCalendarMode, setIsAppointmentsSheetOpen, setWorkspaceTab]);

	return {
		isOpen: isAppointmentsSheetOpen,
		setIsOpen: setIsAppointmentsSheetOpen,
		activeTab,
		handleTabChange,
		handleOpenFullCalendar,
		searchInputRef,
		searchQuery,
		hasSearchQuery: searchQuery.trim().length > 0,
		handleSearchChange,
		clearSearch,
		counts,
		visibleAppointments,
	};
}
