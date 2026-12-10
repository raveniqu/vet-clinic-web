import { useCallback, useMemo } from "react";
import { useAppointmentDetailTabContext } from "#/client/features/appointments-old/contexts/appointment-detail-tab.context";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { getConfirmationStatusMeta } from "#/client/features/appointments-old/models/appointment-transitions.helpers";

export type DetailStepperNodeStatus = "done" | "current" | "upcoming";

export interface DetailStepperNode {
	readonly key: "booked" | "confirmed" | "checked-in" | "completed";
	readonly stepNumber: number;
	readonly label: string;
	readonly status: DetailStepperNodeStatus;
}

export type DetailNextStepActionKind =
	| "confirm"
	| "check-in"
	| "queue"
	| "reschedule"
	| "open-rescheduled"
	| "none";

export interface DetailNextStepBannerView {
	readonly tone: "warning" | "info" | "success" | "negative" | "neutral";
	readonly title: string;
	readonly description: string;
	readonly primaryActionKind: DetailNextStepActionKind;
	readonly primaryActionLabel: string | null;
	readonly showContactShortcut: boolean;
	readonly showQuickCheckInShortcut: boolean;
}

export function useDetailWorkflowStepper() {
	const { appointments, confirmBooking, setActiveTab } =
		useAppointmentsWorkspaceContext();
	const {
		activeOverlay,
		closeActiveOverlay,
		openCheckInDialog,
		openDetailSheet,
	} = useAppointmentsOverlaysContext();
	const { setActiveTab: setDetailTab } = useAppointmentDetailTabContext();

	const appointment = useMemo(() => {
		if (activeOverlay?.kind !== "DETAIL") return null;
		return (
			appointments.find(
				(item) => item.appointmentId === activeOverlay.appointmentId,
			) ?? null
		);
	}, [activeOverlay, appointments]);

	const steps = useMemo<readonly DetailStepperNode[] | null>(() => {
		if (!appointment) return null;
		const status = appointment.bookingStatus;
		if (
			status === "CANCELLED" ||
			status === "NO_SHOW" ||
			status === "RESCHEDULED"
		) {
			return null;
		}

		const activeIndex =
			status === "PENDING_CONFIRMATION"
				? 1
				: status === "CONFIRMED"
					? 2
					: status === "CHECKED_IN" || status === "IN_SERVICE"
						? 3
						: 4;

		const defs: readonly {
			key: DetailStepperNode["key"];
			stepNumber: number;
			label: string;
		}[] = [
			{ key: "booked", stepNumber: 1, label: "จองนัด" },
			{ key: "confirmed", stepNumber: 2, label: "ยืนยันนัด" },
			{ key: "checked-in", stepNumber: 3, label: "เช็คอิน" },
			{ key: "completed", stepNumber: 4, label: "เสร็จสิ้น" },
		];

		return defs.map((def, idx) => ({
			...def,
			status:
				status === "COMPLETED"
					? "done"
					: idx < activeIndex
						? "done"
						: idx === activeIndex
							? "current"
							: "upcoming",
		}));
	}, [appointment]);

	const nextStep = useMemo<DetailNextStepBannerView | null>(() => {
		if (!appointment) return null;
		const confirmationLabel = getConfirmationStatusMeta(
			appointment.confirmationStatus,
		).label;

		switch (appointment.bookingStatus) {
			case "PENDING_CONFIRMATION":
				return {
					tone: "warning",
					title: "ขั้นตอนถัดไป: ติดตามและยืนยันนัดหมาย",
					description: `สถานะการติดตามปัจจุบัน: ${confirmationLabel} — ติดต่อเจ้าของเพื่อยืนยัน หรือกดยืนยันนัดทันทีเมื่อพร้อม`,
					primaryActionKind: "confirm",
					primaryActionLabel: "ยืนยันนัด",
					showContactShortcut: true,
					showQuickCheckInShortcut: true,
				};
			case "CONFIRMED":
				return {
					tone: "info",
					title: "ขั้นตอนถัดไป: รอรับบริการและเช็คอินเข้าคิว",
					description: `ยืนยันนัดเรียบร้อยแล้ว (${confirmationLabel}) — เมื่อลูกค้าพาสัตว์เลี้ยงมาถึงคลินิก กดเช็คอินเข้าคิวเพื่อส่งเข้าห้องตรวจ`,
					primaryActionKind: "check-in",
					primaryActionLabel: "เช็คอินเข้าคิว",
					showContactShortcut: false,
					showQuickCheckInShortcut: false,
				};
			case "CHECKED_IN":
			case "IN_SERVICE":
				return {
					tone: "success",
					title: appointment.linkedQueueNumber
						? `เช็คอินเข้าคิวแล้ว (${appointment.linkedQueueNumber})`
						: "เช็คอินเข้าสู่ระบบคิวแล้ว",
					description:
						appointment.bookingStatus === "IN_SERVICE"
							? "สัตว์เลี้ยงกำลังเข้ารับการตรวจในห้องตรวจ สามารถติดตามต่อที่บอร์ดจัดการคิว"
							: "สัตว์เลี้ยงอยู่ในคิวรอตรวจ สามารถเปิดบอร์ดจัดการคิวเพื่อเรียกเข้าห้องตรวจ",
					primaryActionKind: "queue",
					primaryActionLabel: appointment.linkedQueueNumber
						? `เปิดบอร์ดคิว (${appointment.linkedQueueNumber})`
						: "เปิดบอร์ดจัดการคิว",
					showContactShortcut: false,
					showQuickCheckInShortcut: false,
				};
			case "NO_SHOW":
				return {
					tone: "negative",
					title: "บันทึกว่าไม่มาตามนัดแล้ว",
					description: "สามารถเลือกวันและเวลาใหม่เพื่อสร้างใบนัดต่อเนื่องให้ลูกค้าได้ทันที",
					primaryActionKind: "reschedule",
					primaryActionLabel: "นัดหมายวัน-เวลาใหม่",
					showContactShortcut: false,
					showQuickCheckInShortcut: false,
				};
			case "RESCHEDULED":
				return {
					tone: "neutral",
					title: "นัดหมายนี้ถูกเลื่อนไปยังใบนัดใหม่แล้ว",
					description: appointment.rescheduledToAppointmentNumber
						? `ใบนัดใหม่คือ ${appointment.rescheduledToAppointmentNumber} (ใบนัดเดิมถูกล็อกเป็นแบบอ่านอย่างเดียว)`
						: "ใบนัดเดิมถูกล็อกเป็นแบบอ่านอย่างเดียว",
					primaryActionKind: appointment.rescheduledToAppointmentId
						? "open-rescheduled"
						: "none",
					primaryActionLabel: appointment.rescheduledToAppointmentNumber
						? `เปิดใบนัดใหม่ (${appointment.rescheduledToAppointmentNumber})`
						: null,
					showContactShortcut: false,
					showQuickCheckInShortcut: false,
				};
			case "CANCELLED":
				return {
					tone: "negative",
					title: "นัดหมายนี้ถูกยกเลิกแล้ว",
					description:
						appointment.cancellationReason ??
						"ยกเลิกการนัดหมายเรียบร้อยแล้ว (ข้อมูลสำหรับอ้างอิงเท่านั้น)",
					primaryActionKind: "none",
					primaryActionLabel: null,
					showContactShortcut: false,
					showQuickCheckInShortcut: false,
				};
			case "COMPLETED":
				return {
					tone: "success",
					title: "ให้บริการนัดหมายนี้เสร็จสิ้นแล้ว",
					description:
						"สามารถตรวจสอบรายละเอียดบริการและประวัติการติดต่อย้อนหลังได้จากแท็บด้านล่าง",
					primaryActionKind: "none",
					primaryActionLabel: null,
					showContactShortcut: false,
					showQuickCheckInShortcut: false,
				};
		}
	}, [appointment]);

	const handleConfirmBooking = useCallback(() => {
		if (appointment) confirmBooking(appointment.appointmentId);
	}, [appointment, confirmBooking]);

	const handleCheckIn = useCallback(() => {
		if (appointment) openCheckInDialog(appointment.appointmentId);
	}, [appointment, openCheckInDialog]);

	const goToContactTab = useCallback(() => {
		setDetailTab("contact");
	}, [setDetailTab]);

	const goToRescheduleTab = useCallback(() => {
		setDetailTab("reschedule");
	}, [setDetailTab]);

	const handleGoToTodayQueue = useCallback(() => {
		closeActiveOverlay();
		setActiveTab("today");
	}, [closeActiveOverlay, setActiveTab]);

	const handleOpenRescheduledTarget = useCallback(() => {
		if (appointment?.rescheduledToAppointmentId) {
			openDetailSheet(appointment.rescheduledToAppointmentId);
		}
	}, [appointment?.rescheduledToAppointmentId, openDetailSheet]);

	return {
		hasAppointment: appointment !== null,
		steps,
		nextStep,
		handleConfirmBooking,
		handleCheckIn,
		goToContactTab,
		goToRescheduleTab,
		handleGoToTodayQueue,
		handleOpenRescheduledTarget,
	};
}
