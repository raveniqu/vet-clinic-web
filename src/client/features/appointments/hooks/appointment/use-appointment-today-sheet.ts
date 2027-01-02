import type { ChangeEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import type { AppointmentTodayTab } from "#/client/features/appointments/models/appointment/appointment-walk-in-form.model";
import type { AppointmentItemDto } from "#/shared/schemas/appointments/appointment-responses.schema";
import { useAppointmentsBoardData } from "./use-appointments";

function categorizeAppointmentTab(
	apt: AppointmentItemDto,
): AppointmentTodayTab {
	if (
		apt.bookingStatus === "PENDING_CONFIRMATION" ||
		apt.bookingStatus === "CONFIRMED"
	) {
		return "WAITING";
	}
	if (apt.bookingStatus === "IN_SERVICE" || apt.bookingStatus === "COMPLETED") {
		return "IN_SERVICE_OR_DONE";
	}
	return "OTHER";
}

function matchesAppointmentSearch(
	apt: AppointmentItemDto,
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
		apt.linkedEncounterNumber ?? "",
	].some((field) => field.toLowerCase().includes(query));
}

export function useAppointmentTodaySheet() {
	const { todaySheetOpen, setTodaySheetOpen, closeTodaySheet } =
		useAppointmentOverlayContext();
	const { todayIso, appointments } = useAppointmentsBoardData();

	const [searchQuery, setSearchQuery] = useState("");
	const [activeTab, setActiveTab] = useState<AppointmentTodayTab>("WAITING");
	const searchInputRef = useRef<HTMLInputElement | null>(null);

	useEffect(() => {
		if (!todaySheetOpen) {
			setSearchQuery("");
			setActiveTab("WAITING");
		}
	}, [todaySheetOpen]);

	const sortedTodayAppointments = useMemo(
		() =>
			appointments
				.filter((apt) => apt.appointmentDate === todayIso)
				.sort(
					(a, b) =>
						new Date(a.scheduledStartAt).getTime() -
						new Date(b.scheduledStartAt).getTime(),
				),
		[appointments, todayIso],
	);

	const counts = useMemo(() => {
		let waiting = 0;
		let inServiceOrDone = 0;
		let other = 0;

		for (const apt of sortedTodayAppointments) {
			const category = categorizeAppointmentTab(apt);
			if (category === "WAITING") {
				waiting += 1;
			} else if (category === "IN_SERVICE_OR_DONE") {
				inServiceOrDone += 1;
			} else {
				other += 1;
			}
		}

		return {
			WAITING: waiting,
			IN_SERVICE_OR_DONE: inServiceOrDone,
			OTHER: other,
		};
	}, [sortedTodayAppointments]);

	const visibleAppointments = useMemo(() => {
		const normalizedQuery = searchQuery.trim().toLowerCase();
		return sortedTodayAppointments.filter((apt) => {
			if (categorizeAppointmentTab(apt) !== activeTab) return false;
			return matchesAppointmentSearch(apt, normalizedQuery);
		});
	}, [activeTab, searchQuery, sortedTodayAppointments]);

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
			nextValue === "WAITING" ||
			nextValue === "IN_SERVICE_OR_DONE" ||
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
