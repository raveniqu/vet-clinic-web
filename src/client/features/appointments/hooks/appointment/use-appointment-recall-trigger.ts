import { useCallback, useMemo } from "react";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import {
	computeRecallUrgency,
	isFollowUpArchived,
	isVaccinePlanArchived,
} from "#/client/features/appointments/helpers/appointment/appointment-recall.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import type { AppointmentRecallTab } from "#/client/features/appointments/models/appointment/appointment-recall.model";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function useAppointmentRecallTrigger() {
	const { todayIso, followUps, vaccinePlans } = useAppointmentsBoardData();
	const { recallSheetOpen, openRecallSheet } = useAppointmentOverlayContext();
	const isMobile = useIsMobile();

	const summary = useMemo(() => {
		let pendingFollowUps = 0;
		let overdueFollowUps = 0;
		for (const item of followUps) {
			if (isFollowUpArchived(item)) continue;
			pendingFollowUps += 1;
			if (
				computeRecallUrgency(item.recommendedDate, todayIso).bucket ===
				"OVERDUE"
			) {
				overdueFollowUps += 1;
			}
		}

		let pendingVaccinePlans = 0;
		let overdueVaccinePlans = 0;
		for (const item of vaccinePlans) {
			if (isVaccinePlanArchived(item)) continue;
			pendingVaccinePlans += 1;
			if (
				computeRecallUrgency(item.plannedDueDate, todayIso).bucket === "OVERDUE"
			) {
				overdueVaccinePlans += 1;
			}
		}

		const totalActionable = pendingFollowUps + pendingVaccinePlans;
		const overdueCount = overdueFollowUps + overdueVaccinePlans;

		let preferredTab: AppointmentRecallTab = "FOLLOW_UPS";
		if (
			(overdueFollowUps === 0 && overdueVaccinePlans > 0) ||
			(pendingFollowUps === 0 && pendingVaccinePlans > 0)
		) {
			preferredTab = "VACCINE_PLANS";
		}

		return {
			totalActionable,
			overdueCount,
			preferredTab,
		};
	}, [followUps, vaccinePlans, todayIso]);

	const handleOpenRecallSheet = useCallback(() => {
		openRecallSheet(summary.preferredTab);
	}, [openRecallSheet, summary.preferredTab]);

	return {
		isOpen: recallSheetOpen,
		isMobile,
		totalActionable: summary.totalActionable,
		overdueCount: summary.overdueCount,
		handleOpenRecallSheet,
	};
}
