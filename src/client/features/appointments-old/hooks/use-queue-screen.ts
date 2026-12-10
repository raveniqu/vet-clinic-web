import { useCallback, useMemo } from "react";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { useQueueBoardContext } from "#/client/features/appointments-old/contexts/queue-board.context";
import { formatThaiLongDate } from "#/client/shared/helpers/formatters";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function useQueueScreen() {
	const isMobile = useIsMobile();
	const { todayIso } = useAppointmentsWorkspaceContext();
	const {
		todayAppointments,
		setIsAppointmentsSheetOpen,
		setIsWalkInSheetOpen,
	} = useQueueBoardContext();

	const pendingCheckInCount = useMemo(
		() =>
			todayAppointments.filter(
				(item) =>
					item.bookingStatus === "PENDING_CONFIRMATION" ||
					item.bookingStatus === "CONFIRMED",
			).length,
		[todayAppointments],
	);

	const todayDateLabel = useMemo(
		() => formatThaiLongDate(todayIso, "วันนี้"),
		[todayIso],
	);

	const openAppointmentsSheet = useCallback(() => {
		setIsAppointmentsSheetOpen(true);
	}, [setIsAppointmentsSheetOpen]);

	const openWalkInSheet = useCallback(() => {
		setIsWalkInSheetOpen(true);
	}, [setIsWalkInSheetOpen]);

	return {
		isMobile,
		todayDateIso: todayIso,
		todayDateLabel,
		pendingCheckInCount,
		openAppointmentsSheet,
		openWalkInSheet,
	};
}
