import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getAppointmentsBoardQuery } from "#/client/caches/appointments/queries/get-appointments-board.query";
import { useEncountersOverlayContext } from "../contexts/encounters-overlay.context";
import { useEncountersScreen } from "./use-encounters-screen";

export function useEncounterReceiveQueueTrigger() {
	const { isMobile, permissions } = useEncountersScreen();
	const { openReceiveFromQueue } = useEncountersOverlayContext();
	const boardQuery = useQuery({
		...getAppointmentsBoardQuery(),
		enabled: permissions.canReceiveFromQueue,
	});

	const waitingCount = useMemo(() => {
		const todayIso = boardQuery.data?.referenceTodayIso;
		return (boardQuery.data?.appointments ?? []).filter(
			(apt) =>
				apt.appointmentDate === todayIso &&
				(apt.bookingStatus === "PENDING_CONFIRMATION" ||
					apt.bookingStatus === "CONFIRMED"),
		).length;
	}, [boardQuery.data?.appointments, boardQuery.data?.referenceTodayIso]);

	return {
		isVisible: permissions.canReceiveFromQueue,
		isMobile,
		waitingCount,
		onTrigger: openReceiveFromQueue,
	};
}
