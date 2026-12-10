import { useCallback, useMemo, useState } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { findAllImpactedAppointments } from "#/client/features/appointments-old/models/appointment-impact.helpers";

export type ImpactedFilterTab = "ALL" | "VET_DISRUPTION" | "PDPA_PHONE";

export function useImpactedAppointmentsSheet() {
	const {
		todayIso,
		appointments,
		vets,
		businessHours,
		closures,
		workSchedules,
		approvedLeaves,
		scheduleExceptions,
	} = useAppointmentsWorkspaceContext();
	const { activeOverlay, closeActiveOverlay, openExceptionsSheet } =
		useAppointmentsOverlaysContext();

	const [filterTab, setFilterTab] = useState<ImpactedFilterTab>("ALL");

	const impactedItems = useMemo(
		() =>
			findAllImpactedAppointments({
				todayIso,
				appointments,
				vets,
				businessHours,
				closures,
				workSchedules,
				approvedLeaves,
				scheduleExceptions,
			}),
		[
			appointments,
			approvedLeaves,
			businessHours,
			closures,
			scheduleExceptions,
			todayIso,
			vets,
			workSchedules,
		],
	);

	const counts = useMemo(() => {
		const vetDisruption = impactedItems.filter(
			(item) =>
				item.impactKind === "VET_LEAVE" || item.impactKind === "SCHEDULE_BLOCK",
		).length;
		const pdpaPhone = impactedItems.filter(
			(item) => !item.appointment.ownerAppointmentConsent,
		).length;
		return {
			all: impactedItems.length,
			vetDisruption,
			pdpaPhone,
		};
	}, [impactedItems]);

	const filteredItems = useMemo(() => {
		switch (filterTab) {
			case "VET_DISRUPTION":
				return impactedItems.filter(
					(item) =>
						item.impactKind === "VET_LEAVE" ||
						item.impactKind === "SCHEDULE_BLOCK",
				);
			case "PDPA_PHONE":
				return impactedItems.filter(
					(item) => !item.appointment.ownerAppointmentConsent,
				);
			default:
				return impactedItems;
		}
	}, [filterTab, impactedItems]);

	const handleTabChange = useCallback((value: string) => {
		if (
			value === "ALL" ||
			value === "VET_DISRUPTION" ||
			value === "PDPA_PHONE"
		) {
			setFilterTab(value);
		}
	}, []);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen) {
				closeActiveOverlay();
			}
		},
		[closeActiveOverlay],
	);

	const handleOpenExceptions = useCallback(() => {
		openExceptionsSheet();
	}, [openExceptionsSheet]);

	return {
		isOpen: activeOverlay?.kind === "IMPACTED",
		filterTab,
		counts,
		filteredItems,
		handleTabChange,
		handleOpenChange,
		handleCloseSheet: closeActiveOverlay,
		handleOpenExceptions,
	};
}
