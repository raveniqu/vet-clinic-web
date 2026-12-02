import { useCallback, useMemo } from "react";
import { useQueueBoardContext } from "#/client/features/queue/contexts/queue-board.context";
import { MOCK_QUEUE_DATE_ISO } from "#/client/features/queue/hooks/use-queue-data.mock";
import { formatThaiLongDate } from "#/client/shared/helpers/formatters";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function useQueueScreen() {
	const isMobile = useIsMobile();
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
		() => formatThaiLongDate(MOCK_QUEUE_DATE_ISO, "วันนี้"),
		[],
	);

	const openAppointmentsSheet = useCallback(() => {
		setIsAppointmentsSheetOpen(true);
	}, [setIsAppointmentsSheetOpen]);

	const openWalkInSheet = useCallback(() => {
		setIsWalkInSheetOpen(true);
	}, [setIsWalkInSheetOpen]);

	return {
		isMobile,
		todayDateIso: MOCK_QUEUE_DATE_ISO,
		todayDateLabel,
		pendingCheckInCount,
		openAppointmentsSheet,
		openWalkInSheet,
	};
}
