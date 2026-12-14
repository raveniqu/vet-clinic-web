import { useCallback } from "react";
import { useAppointmentImpactedContext } from "#/client/features/appointments/contexts/appointment/appointment-impacted.context";

export function useAppointmentImpactedSheet() {
	const { isOpen, closeSheet } = useAppointmentImpactedContext();

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen) {
				closeSheet();
			}
		},
		[closeSheet],
	);

	return {
		isOpen,
		handleOpenChange,
	};
}
