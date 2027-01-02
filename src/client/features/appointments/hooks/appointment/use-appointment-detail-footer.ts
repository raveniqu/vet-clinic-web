import { useCallback, useMemo } from "react";
import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import type { AppointmentDetailDialogKind } from "#/client/features/appointments/models/appointment/appointment.model";

export const APPOINTMENT_DETAIL_EDIT_FORM_ID = "appointment-detail-edit-form";

export type DetailFooterPrimaryKind =
	| "start-service"
	| "open-encounter"
	| "complete-case"
	| "open-rescheduled"
	| "rebook"
	| "reschedule";

export interface DetailFooterAction {
	readonly kind: DetailFooterPrimaryKind;
	readonly label: string;
	readonly isPending: boolean;
}

export interface DetailFooterOverflowAction {
	readonly kind: Exclude<AppointmentDetailDialogKind, null>;
	readonly label: string;
	readonly destructive: boolean;
	readonly disabled?: boolean;
	readonly disabledTooltip?: string;
}

export function useAppointmentDetailFooter() {
	const {
		appointment,
		allowedActions,
		isEditMode,
		isEditDirty,
		isSameDayAsToday,
		isPastAppointment,
		isUpdatingAppointment,
		isStartingService,
		isCompletingAppointment,
		isMutating,
		enterEditMode,
		requestCancelEdit,
		requestCloseSheet,
		openDialog,
		handleStartService,
		requestCompleteCase,
		handleOpenEncounter,
		handleOpenAppointmentById,
		handleRebookAppointment,
	} = useAppointmentDetailContext();

	const primaryAction = useMemo<DetailFooterAction | null>(() => {
		if (!appointment) return null;

		switch (appointment.bookingStatus) {
			case "PENDING_CONFIRMATION":
				return isSameDayAsToday
					? {
							kind: "start-service",
							label: "ส่งเข้าตรวจ",
							isPending: isStartingService,
						}
					: null;

			case "CONFIRMED":
				if (isSameDayAsToday) {
					return {
						kind: "start-service",
						label: "ส่งเข้าตรวจ",
						isPending: isStartingService,
					};
				}
				return {
					kind: "reschedule",
					label: isPastAppointment ? "เลื่อนนัดหมายใหม่" : "เลื่อนนัดหมาย",
					isPending: false,
				};

			case "IN_SERVICE":
				return allowedActions.canOpenEncounter
					? {
							kind: "open-encounter",
							label: "เปิดดูห้องตรวจ",
							isPending: false,
						}
					: {
							kind: "complete-case",
							label: "ปิดเคส",
							isPending: isCompletingAppointment,
						};

			case "COMPLETED":
				return allowedActions.canOpenEncounter
					? {
							kind: "open-encounter",
							label: "เปิดดูเวชระเบียน",
							isPending: false,
						}
					: null;

			case "NO_SHOW":
			case "CANCELLED":
				return {
					kind: "rebook",
					label: "สร้างใบนัดหมายใหม่",
					isPending: false,
				};

			case "RESCHEDULED":
				return appointment.rescheduledToAppointmentId
					? {
							kind: "open-rescheduled",
							label: "เปิดดูใบนัดใหม่",
							isPending: false,
						}
					: null;
		}
	}, [
		allowedActions.canOpenEncounter,
		appointment,
		isCompletingAppointment,
		isPastAppointment,
		isSameDayAsToday,
		isStartingService,
	]);

	const secondaryAction = useMemo<DetailFooterAction | null>(() => {
		if (!appointment) return null;
		if (
			appointment.bookingStatus === "IN_SERVICE" &&
			allowedActions.canOpenEncounter &&
			allowedActions.canCompleteCase
		) {
			return {
				kind: "complete-case",
				label: "ปิดเคส",
				isPending: isCompletingAppointment,
			};
		}
		return null;
	}, [
		allowedActions.canCompleteCase,
		allowedActions.canOpenEncounter,
		appointment,
		isCompletingAppointment,
	]);

	const overflowActions = useMemo<readonly DetailFooterOverflowAction[]>(() => {
		if (!appointment) return [];
		const list: DetailFooterOverflowAction[] = [];
		const isOverdueConfirmed =
			appointment.bookingStatus === "CONFIRMED" && isPastAppointment;

		if (allowedActions.canReschedule && primaryAction?.kind !== "reschedule") {
			list.push({
				kind: "reschedule",
				label: "เลื่อนนัดหมาย (วัน/เวลา)",
				destructive: false,
			});
		}
		if (allowedActions.canSendReminder) {
			list.push({
				kind: "reminder",
				label: "บันทึกการติดต่อ / ส่งแจ้งเตือน",
				destructive: false,
			});
		}
		if (allowedActions.canMarkNoShow && !isOverdueConfirmed) {
			list.push({
				kind: "no-show",
				label: "บันทึกไม่มาตามนัด",
				destructive: true,
			});
		}
		if (allowedActions.canCancel) {
			list.push({
				kind: "cancel",
				label: "ยกเลิกนัดหมาย",
				destructive: true,
			});
		}
		return list;
	}, [allowedActions, appointment, isPastAppointment, primaryAction?.kind]);

	const handlePrimaryClick = useCallback(() => {
		if (!primaryAction || isMutating) return;
		switch (primaryAction.kind) {
			case "start-service":
				void handleStartService();
				return;
			case "open-encounter":
				handleOpenEncounter();
				return;
			case "complete-case":
				requestCompleteCase();
				return;
			case "open-rescheduled":
				if (appointment?.rescheduledToAppointmentId) {
					handleOpenAppointmentById(appointment.rescheduledToAppointmentId);
				}
				return;
			case "rebook":
				handleRebookAppointment();
				return;
			case "reschedule":
				openDialog("reschedule");
				return;
		}
	}, [
		appointment?.rescheduledToAppointmentId,
		handleOpenAppointmentById,
		handleOpenEncounter,
		handleRebookAppointment,
		handleStartService,
		isMutating,
		openDialog,
		primaryAction,
		requestCompleteCase,
	]);

	const handleSecondaryClick = useCallback(() => {
		if (!secondaryAction || isMutating) return;
		if (secondaryAction.kind === "complete-case") {
			requestCompleteCase();
		}
	}, [isMutating, requestCompleteCase, secondaryAction]);

	return {
		hasAppointment: Boolean(appointment),
		isEditMode,
		isEditDirty,
		editFormId: APPOINTMENT_DETAIL_EDIT_FORM_ID,
		isSavingEdit: isUpdatingAppointment,
		isMutating,
		canEditDetails: allowedActions.canEditDetails,
		primaryAction,
		secondaryAction,
		overflowActions,
		hasOverflowActions: overflowActions.length > 0,
		handleEnterEdit: enterEditMode,
		handleCancelEdit: requestCancelEdit,
		handleClose: requestCloseSheet,
		handlePrimaryClick,
		handleSecondaryClick,
		openDialog,
	};
}
