import { useCallback } from "react";
import { useAppointmentRecallContext } from "#/client/features/appointments/contexts/appointment/appointment-recall.context";
import type { AppointmentRecallTab } from "#/client/features/appointments/models/appointment/appointment-recall.model";

export function useAppointmentRecallSheet() {
	const { isOpen, handleSheetOpenChange, activeTab, setActiveTab, counts } =
		useAppointmentRecallContext();

	const handleTabChange = useCallback(
		(nextTab: string) => {
			if (nextTab === "FOLLOW_UPS" || nextTab === "VACCINE_PLANS") {
				setActiveTab(nextTab satisfies AppointmentRecallTab);
			}
		},
		[setActiveTab],
	);

	return {
		isOpen,
		handleSheetOpenChange,
		activeTab,
		handleTabChange,
		counts,
	};
}
