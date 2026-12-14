import { useCallback, useMemo } from "react";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import { useSidebar } from "#/client/shared/shadcn/components/ui/sidebar";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function useAppointmentScheduleExceptionTrigger() {
	const isMobile = useIsMobile();
	const { open: isSidebarOpen } = useSidebar();
	const { selectedDateParam } = useAppointmentsHeaderContext();
	const { scheduleExceptions } = useAppointmentsBoardData();
	const { openScheduleExceptions } = useAppointmentOverlayContext();

	const activeOnSelectedDateCount = useMemo(
		() =>
			scheduleExceptions.filter(
				(item) =>
					item.status === "ACTIVE" && item.exceptionDate === selectedDateParam,
			).length,
		[scheduleExceptions, selectedDateParam],
	);

	const totalActiveCount = useMemo(
		() => scheduleExceptions.filter((item) => item.status === "ACTIVE").length,
		[scheduleExceptions],
	);

	const handleOpen = useCallback(() => {
		openScheduleExceptions({
			tab: "list",
			initialDateScope: "all",
		});
	}, [openScheduleExceptions]);

	return {
		isMobile,
		isSidebarOpen,
		activeOnSelectedDateCount,
		totalActiveCount,
		handleOpen,
	};
}
