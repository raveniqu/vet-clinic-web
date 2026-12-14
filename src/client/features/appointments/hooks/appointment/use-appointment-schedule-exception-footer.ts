import { useMemo } from "react";
import { useAppointmentScheduleExceptionContext } from "#/client/features/appointments/contexts/appointment/appointment-schedule-exception.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { matchesScheduleExceptionListFilters } from "#/client/features/appointments/helpers/appointment/appointment-schedule-exception.helper";
import { APPOINTMENT_SCHEDULE_EXCEPTION_FORM_ID } from "#/client/features/appointments/hooks/appointment/use-appointment-schedule-exception-create-form";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";

export function useAppointmentScheduleExceptionFooter() {
	const {
		activeTab,
		dateScope,
		vetFilter,
		intentFilter,
		isCreatingScheduleException,
		isCancellingException,
		createFormFooterState,
		closeSheet,
		openCreateTab,
		openListTab,
	} = useAppointmentScheduleExceptionContext();
	const { selectedDateParam } = useAppointmentsHeaderContext();
	const { scheduleExceptions } = useAppointmentsBoardData();

	const listCounts = useMemo(() => {
		const activeItems = scheduleExceptions.filter(
			(item) => item.status === "ACTIVE",
		);
		const filteredCount = activeItems.filter((item) =>
			matchesScheduleExceptionListFilters(item, {
				dateScope,
				selectedDateParam,
				vetFilter,
				intentFilter,
			}),
		).length;
		return {
			totalActiveCount: activeItems.length,
			filteredActiveCount: filteredCount,
		};
	}, [
		dateScope,
		intentFilter,
		scheduleExceptions,
		selectedDateParam,
		vetFilter,
	]);

	const hasActiveFilters =
		dateScope !== "all" || vetFilter !== "ALL" || intentFilter !== "ALL";

	return {
		activeTab,
		formId: APPOINTMENT_SCHEDULE_EXCEPTION_FORM_ID,
		totalActiveCount: listCounts.totalActiveCount,
		filteredActiveCount: listCounts.filteredActiveCount,
		hasActiveFilters,
		isCreatingException: isCreatingScheduleException,
		isCancellingException,
		isCreateBlocked: createFormFooterState.isBlocked,
		createSubmitLabel: createFormFooterState.submitLabel,
		handleClose: closeSheet,
		handleOpenCreateTab: openCreateTab,
		handleBackToList: openListTab,
	};
}
