import { useCallback, useMemo } from "react";
import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import {
	CANCELLATION_TYPE_LABEL_MAP,
	CONFIRMATION_STATUS_META_MAP,
} from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { formatThaiDateTimeLabel } from "#/client/features/appointments/helpers/queue/queue-time.helper";
import { parseIsoDateToUtcNoon } from "#/client/shared/helpers/bangkok-time.helper";

export type AppointmentStepperNodeStatus = "done" | "current" | "upcoming";

export interface AppointmentStepperNode {
	readonly key: "booked" | "confirmed" | "queue";
	readonly stepNumber: number;
	readonly label: string;
	readonly status: AppointmentStepperNodeStatus;
}

export type NextActionButtonKind =
	| "confirm"
	| "check-in"
	| "open-queue"
	| "reschedule"
	| "reminder"
	| "no-show"
	| "rebook"
	| "open-rescheduled";

export interface AppointmentNextActionBanner {
	readonly tone: "warning" | "info" | "success" | "negative" | "neutral";
	readonly title: string;
	readonly description: string;
	readonly metaDescription?: string | null;
	readonly primaryActionKind: NextActionButtonKind | null;
	readonly primaryActionLabel: string | null;
	readonly secondaryActionKind: NextActionButtonKind | null;
	readonly secondaryActionLabel: string | null;
}

export function useAppointmentDetailStepper() {
	const {
		appointment,
		todayIso,
		isEditMode,
		isSameDayAsToday,
		isFutureAppointment,
		isPastAppointment,
		isUpdatingConfirmation,
		isCheckingInAppointment,
		openDialog,
		handleConfirmBooking,
		handleCheckIn,
		handleOpenQueueBoard,
		handleOpenAppointmentById,
		handleRebookAppointment,
	} = useAppointmentDetailContext();

	const steps = useMemo<readonly AppointmentStepperNode[] | null>(() => {
		if (!appointment) return null;
		const status = appointment.bookingStatus;
		if (
			status === "CANCELLED" ||
			status === "NO_SHOW" ||
			status === "RESCHEDULED"
		) {
			return null;
		}

		const isCompleted = status === "COMPLETED";
		const activeIndex =
			status === "PENDING_CONFIRMATION"
				? 1
				: status === "CONFIRMED" ||
						status === "CHECKED_IN" ||
						status === "IN_SERVICE"
					? 2
					: 3;

		const defs: readonly {
			key: AppointmentStepperNode["key"];
			stepNumber: number;
			label: string;
		}[] = [
			{ key: "booked", stepNumber: 1, label: "จองนัด" },
			{ key: "confirmed", stepNumber: 2, label: "ยืนยันนัด" },
			{ key: "queue", stepNumber: 3, label: "เช็คอิน / คิว" },
		];

		return defs.map((def, idx) => ({
			...def,
			status: isCompleted
				? "done"
				: idx < activeIndex
					? "done"
					: idx === activeIndex
						? "current"
						: "upcoming",
		}));
	}, [appointment]);

	const nextAction = useMemo<AppointmentNextActionBanner | null>(() => {
		if (!appointment) return null;
		const confirmationLabel =
			CONFIRMATION_STATUS_META_MAP[appointment.confirmationStatus].label;

		switch (appointment.bookingStatus) {
			case "PENDING_CONFIRMATION":
				return {
					tone: "warning",
					title: isSameDayAsToday
						? "นัดหมายวันนี้: รอยืนยันและเช็คอินเข้าคิว"
						: "ขั้นตอนถัดไป: ติดต่อและยืนยันนัดหมาย",
					description: isSameDayAsToday
						? `สถานะติดต่อ: ${confirmationLabel} — กดยืนยันนัดหรือเช็คอินเข้าคิวทันทีเมื่อลูกค้ามาถึงคลินิก`
						: `สถานะติดต่อ: ${confirmationLabel} — ติดต่อเจ้าของเพื่อยืนยันนัดล่วงหน้าก่อนวันรับบริการ`,
					primaryActionKind: isSameDayAsToday ? "check-in" : "confirm",
					primaryActionLabel: isSameDayAsToday ? "เช็คอินเข้าคิวเลย" : "ยืนยันนัดหมาย",
					secondaryActionKind: isSameDayAsToday ? "confirm" : "reminder",
					secondaryActionLabel: isSameDayAsToday
						? "ยืนยันนัดอย่างเดียว"
						: "บันทึกติดต่อ / แจ้งเตือน",
				};

			case "CONFIRMED":
				if (isSameDayAsToday) {
					return {
						tone: "info",
						title: "นัดหมายวันนี้พร้อมรับบริการ",
						description:
							"ลูกค้ายืนยันนัดแล้ว เมื่อเจ้าของพาสัตว์เลี้ยงมาถึงคลินิก กดเช็คอินเพื่อออกบัตรคิวและส่งเข้าห้องตรวจ",
						primaryActionKind: "check-in",
						primaryActionLabel: "เช็คอินเข้าคิว",
						secondaryActionKind: null,
						secondaryActionLabel: null,
					};
				}
				if (isFutureAppointment) {
					const todayUtc = parseIsoDateToUtcNoon(todayIso);
					const aptUtc = parseIsoDateToUtcNoon(appointment.appointmentDate);
					const daysAhead =
						todayUtc && aptUtc
							? Math.max(
									1,
									Math.round(
										(aptUtc.getTime() - todayUtc.getTime()) / 86_400_000,
									),
								)
							: 1;
					return {
						tone: "info",
						title: `นัดหมายล่วงหน้า (อีก ${daysAhead} วัน)`,
						description:
							"ยืนยันนัดหมายเรียบร้อยแล้ว สามารถส่งแจ้งเตือนล่วงหน้าหรือปรับเปลี่ยนวัน-เวลาเมื่อลูกค้าขอเลื่อน",
						primaryActionKind: "reschedule",
						primaryActionLabel: "เลื่อนนัดหมาย",
						secondaryActionKind: "reminder",
						secondaryActionLabel: "แจ้งเตือน / ติดต่อ",
					};
				}
				return {
					tone: "warning",
					title: "เลยกำหนดเวลานัดหมายแล้ว",
					description: isPastAppointment
						? "เลยวันนัดโดยยังไม่มีการเช็คอินเข้าคิว กรุณาเลื่อนนัดใหม่หรือบันทึกว่าไม่มาตามนัด"
						: "ตรวจสอบสถานะการมาตามนัดของลูกค้า",
					primaryActionKind: "reschedule",
					primaryActionLabel: "เลื่อนนัดหมายใหม่",
					secondaryActionKind: "no-show",
					secondaryActionLabel: "บันทึกไม่มาตามนัด",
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
							? "สัตว์เลี้ยงกำลังเข้ารับบริการในห้องตรวจ เปิดบอร์ดคิวเพื่อติดตามและอัปเดตสถานะต่อ"
							: "สัตว์เลี้ยงอยู่ในคิวรอตรวจของวันนี้ สามารถเปิดดูหรือเรียกตรวจต่อได้ในบอร์ดคิว",
					primaryActionKind: "open-queue",
					primaryActionLabel: "เปิดดูในบอร์ดคิว",
					secondaryActionKind: null,
					secondaryActionLabel: null,
				};

			case "COMPLETED":
				return {
					tone: "success",
					title: "รับบริการตามนัดเสร็จสิ้นแล้ว",
					description: appointment.linkedQueueNumber
						? `ดำเนินการผ่านคิว ${appointment.linkedQueueNumber} เรียบร้อยแล้ว`
						: "นัดหมายนี้ดำเนินการเสร็จสิ้นเรียบร้อยแล้ว",
					primaryActionKind: appointment.linkedQueueEntryId
						? "open-queue"
						: null,
					primaryActionLabel: appointment.linkedQueueEntryId
						? "เปิดดูในบอร์ดคิว"
						: null,
					secondaryActionKind: null,
					secondaryActionLabel: null,
				};

			case "NO_SHOW": {
				const noShowMeta = appointment.noShowMarkedAt
					? `บันทึกเมื่อ ${formatThaiDateTimeLabel(appointment.noShowMarkedAt)}`
					: null;
				return {
					tone: "negative",
					title: "บันทึกไม่มาตามนัด",
					description: appointment.noShowNotes
						? `หมายเหตุ: ${appointment.noShowNotes}`
						: "ลูกค้าไม่มาตามนัดหมาย สามารถสร้างใบนัดใหม่โดยดึงข้อมูลเดิมหรือเลื่อนนัดจากใบนี้",
					metaDescription: noShowMeta,
					primaryActionKind: "rebook",
					primaryActionLabel: "สร้างใบนัดหมายใหม่",
					secondaryActionKind: "reschedule",
					secondaryActionLabel: "เลื่อนนัดจากใบนี้",
				};
			}

			case "RESCHEDULED":
				return {
					tone: "neutral",
					title: "ใบนัดนี้ถูกเลื่อนไปยังใบนัดใหม่แล้ว",
					description: appointment.rescheduledToAppointmentNumber
						? `ย้ายไปที่ ${appointment.rescheduledToAppointmentNumber} (ใบนัดเดิมถูกล็อกเป็นแบบอ่านอย่างเดียว)`
						: "ใบนัดเดิมถูกล็อกเป็นแบบอ่านอย่างเดียว",
					primaryActionKind: appointment.rescheduledToAppointmentId
						? "open-rescheduled"
						: null,
					primaryActionLabel: appointment.rescheduledToAppointmentNumber
						? `เปิดดู ${appointment.rescheduledToAppointmentNumber}`
						: appointment.rescheduledToAppointmentId
							? "เปิดดูใบนัดใหม่"
							: null,
					secondaryActionKind: null,
					secondaryActionLabel: null,
				};

			case "CANCELLED": {
				const cancelledMetaParts: string[] = [];
				if (appointment.cancelledAt) {
					cancelledMetaParts.push(
						`ยกเลิกเมื่อ ${formatThaiDateTimeLabel(appointment.cancelledAt)}`,
					);
				}
				if (appointment.cancelledByName?.trim()) {
					cancelledMetaParts.push(`โดย ${appointment.cancelledByName.trim()}`);
				}
				const cancelledMeta =
					cancelledMetaParts.length > 0 ? cancelledMetaParts.join(" · ") : null;

				return {
					tone: "negative",
					title: appointment.cancellationType
						? `ยกเลิกนัดแล้ว (${CANCELLATION_TYPE_LABEL_MAP[appointment.cancellationType]})`
						: "ยกเลิกนัดหมายแล้ว",
					description: appointment.cancellationReason
						? `สาเหตุ: ${appointment.cancellationReason}`
						: "นัดหมายถูกยกเลิกแล้ว สามารถสร้างใบนัดใหม่จากข้อมูลเดิมได้",
					metaDescription: cancelledMeta,
					primaryActionKind: "rebook",
					primaryActionLabel: "สร้างใบนัดหมายใหม่",
					secondaryActionKind: null,
					secondaryActionLabel: null,
				};
			}
		}
	}, [
		appointment,
		isFutureAppointment,
		isPastAppointment,
		isSameDayAsToday,
		todayIso,
	]);

	const triggerAction = useCallback(
		(kind: NextActionButtonKind) => {
			switch (kind) {
				case "confirm":
					void handleConfirmBooking();
					return;
				case "check-in":
					void handleCheckIn();
					return;
				case "open-queue":
					handleOpenQueueBoard();
					return;
				case "reschedule":
					openDialog("reschedule");
					return;
				case "reminder":
					openDialog("reminder");
					return;
				case "no-show":
					openDialog("no-show");
					return;
				case "rebook":
					handleRebookAppointment();
					return;
				case "open-rescheduled":
					if (appointment?.rescheduledToAppointmentId) {
						handleOpenAppointmentById(appointment.rescheduledToAppointmentId);
					}
					return;
			}
		},
		[
			appointment?.rescheduledToAppointmentId,
			handleCheckIn,
			handleConfirmBooking,
			handleOpenAppointmentById,
			handleOpenQueueBoard,
			handleRebookAppointment,
			openDialog,
		],
	);

	return {
		hasAppointment: Boolean(appointment),
		isEditMode,
		steps,
		nextAction,
		isActionPending: isUpdatingConfirmation || isCheckingInAppointment,
		triggerAction,
	};
}
