import { useCallback, useMemo } from "react";
import { useAppointmentScheduleExceptionContext } from "#/client/features/appointments/contexts/appointment/appointment-schedule-exception.context";
import { formatThaiTimeRangeFromIsos } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import { getScheduleExceptionTypeLabel } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";
import type { ScheduleExceptionSheetTab } from "#/client/features/appointments/models/appointment/appointment-schedule-exception.model";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";

export function useAppointmentScheduleExceptionSheet() {
	const {
		isOpen,
		activeTab,
		setActiveTab,
		pendingCancelException,
		isCancellingException,
		dismissCancelDialog,
		confirmCancelException,
		closeSheet,
	} = useAppointmentScheduleExceptionContext();
	const { scheduleExceptions, vetsById } = useAppointmentsBoardData();

	const activeCount = useMemo(
		() => scheduleExceptions.filter((item) => item.status === "ACTIVE").length,
		[scheduleExceptions],
	);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen) {
				closeSheet();
			}
		},
		[closeSheet],
	);

	const handleTabChange = useCallback(
		(nextValue: string) => {
			if (nextValue === "list" || nextValue === "create") {
				setActiveTab(nextValue as ScheduleExceptionSheetTab);
			}
		},
		[setActiveTab],
	);

	const handleConfirmDialogOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen) {
				dismissCancelDialog();
			}
		},
		[dismissCancelDialog],
	);

	const confirmCancelSummary = useMemo(() => {
		if (!pendingCancelException) {
			return {
				title: "",
				description: "",
			};
		}
		const typeLabel = getScheduleExceptionTypeLabel(
			pendingCancelException.exceptionType,
		);
		const vetName =
			vetsById.get(pendingCancelException.veterinarianId)?.fullName ??
			"สัตวแพทย์";
		const dateLabel = formatThaiShortDate(pendingCancelException.exceptionDate);
		const timeRangeLabel = formatThaiTimeRangeFromIsos(
			pendingCancelException.startAt,
			pendingCancelException.endAt,
		);

		return {
			title: `ต้องการยกเลิก "${typeLabel}" หรือไม่?`,
			description: `รายการของ ${vetName} วันที่ ${dateLabel} เวลา ${timeRangeLabel} จะถูกยกเลิกและย้ายไปเก็บในประวัติ โดยระบบจะเปิดช่องเวลานี้กลับเข้าสู่ตารางเวรปกติทันที`,
		};
	}, [pendingCancelException, vetsById]);

	return {
		isOpen,
		activeTab,
		activeCount,
		handleOpenChange,
		handleTabChange,
		isConfirmCancelOpen: pendingCancelException !== null,
		confirmCancelTitle: confirmCancelSummary.title,
		confirmCancelDescription: confirmCancelSummary.description,
		isCancellingException,
		handleConfirmDialogOpenChange,
		confirmCancelException,
	};
}
