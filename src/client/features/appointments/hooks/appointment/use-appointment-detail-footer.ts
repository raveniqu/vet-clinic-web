import { useCallback, useMemo } from "react";
import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import type { AppointmentDetailDialogKind } from "#/client/features/appointments/models/appointment/appointment.model";

export const APPOINTMENT_DETAIL_EDIT_FORM_ID = "appointment-detail-edit-form";

export type DetailFooterPrimaryKind =
	| "confirm"
	| "check-in"
	| "open-queue"
	| "open-rescheduled"
	| "rebook"
	| "reschedule"
	| "reminder";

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
		vets,
		allowedActions,
		isEditMode,
		isEditDirty,
		isSameDayAsToday,
		isPastAppointment,
		isUpdatingAppointment,
		isUpdatingConfirmation,
		isCheckingInAppointment,
		isMutating,
		enterEditMode,
		requestCancelEdit,
		requestCloseSheet,
		openDialog,
		handleConfirmBooking,
		handleCheckIn,
		handleOpenQueueBoard,
		handleOpenAppointmentById,
		handleRebookAppointment,
	} = useAppointmentDetailContext();

	const primaryAction = useMemo<{
		kind: DetailFooterPrimaryKind;
		label: string;
		isPending: boolean;
	} | null>(() => {
		if (!appointment) return null;

		switch (appointment.bookingStatus) {
			case "PENDING_CONFIRMATION":
				if (isSameDayAsToday) {
					return {
						kind: "check-in",
						label: "เช็คอินเข้าคิว",
						isPending: isCheckingInAppointment,
					};
				}
				return {
					kind: "confirm",
					label: "ยืนยันนัดหมาย",
					isPending: isUpdatingConfirmation,
				};

			case "CONFIRMED":
				if (isSameDayAsToday) {
					return {
						kind: "check-in",
						label: "เช็คอินเข้าคิว",
						isPending: isCheckingInAppointment,
					};
				}
				if (isPastAppointment) {
					return {
						kind: "reschedule",
						label: "เลื่อนนัดหมายใหม่",
						isPending: false,
					};
				}
				return {
					kind: "reminder",
					label: "ส่งแจ้งเตือน / ติดต่อ",
					isPending: false,
				};

			case "CHECKED_IN":
			case "IN_SERVICE":
				return {
					kind: "open-queue",
					label: "เปิดดูในบอร์ดคิว",
					isPending: false,
				};

			case "COMPLETED":
				return appointment.linkedQueueEntryId
					? {
							kind: "open-queue",
							label: "เปิดดูในบอร์ดคิว",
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
		appointment,
		isCheckingInAppointment,
		isPastAppointment,
		isSameDayAsToday,
		isUpdatingConfirmation,
	]);

	const activeVetsCount = useMemo(
		() => vets.filter((vet) => vet.status === "ACTIVE").length,
		[vets],
	);

	const overflowActions = useMemo<readonly DetailFooterOverflowAction[]>(() => {
		if (!appointment) return [];
		const list: DetailFooterOverflowAction[] = [];

		if (allowedActions.canReassignVet) {
			const isSingleVetTransferDisabled =
				appointment.veterinarianId !== null && activeVetsCount <= 1;
			list.push({
				kind: "reassign-vet",
				label: "เปลี่ยนสัตวแพทย์ผู้ตรวจ",
				destructive: false,
				disabled: isSingleVetTransferDisabled,
				disabledTooltip: isSingleVetTransferDisabled
					? "ต้องมีสัตวแพทย์ที่ปฏิบัติงานมากกว่า 1 ท่านจึงจะโอนเคสได้"
					: undefined,
			});
		}
		if (allowedActions.canReschedule) {
			list.push({
				kind: "reschedule",
				label: "เลื่อนนัดหมาย (วัน/เวลา/หมอ)",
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
		if (allowedActions.canMarkNoShow) {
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
	}, [activeVetsCount, allowedActions, appointment]);

	const handlePrimaryClick = useCallback(() => {
		if (!primaryAction || isMutating) return;
		switch (primaryAction.kind) {
			case "confirm":
				void handleConfirmBooking();
				return;
			case "check-in":
				void handleCheckIn();
				return;
			case "open-queue":
				handleOpenQueueBoard();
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
			case "reminder":
				openDialog("reminder");
				return;
		}
	}, [
		appointment?.rescheduledToAppointmentId,
		handleCheckIn,
		handleConfirmBooking,
		handleOpenAppointmentById,
		handleOpenQueueBoard,
		handleRebookAppointment,
		isMutating,
		openDialog,
		primaryAction,
	]);

	return {
		hasAppointment: Boolean(appointment),
		isEditMode,
		isEditDirty,
		editFormId: APPOINTMENT_DETAIL_EDIT_FORM_ID,
		isSavingEdit: isUpdatingAppointment,
		isMutating,
		canEditDetails: allowedActions.canEditDetails,
		primaryAction,
		overflowActions,
		hasOverflowActions: overflowActions.length > 0,
		handleEnterEdit: enterEditMode,
		handleCancelEdit: requestCancelEdit,
		handleClose: requestCloseSheet,
		handlePrimaryClick,
		openDialog,
	};
}
