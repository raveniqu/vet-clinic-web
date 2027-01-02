import { useCallback, useMemo } from "react";
import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import { CANCELLATION_TYPE_LABEL_MAP } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import {
	formatThaiDateTimeLabel,
	parseIsoDateToUtcNoon,
} from "#/client/shared/helpers/bangkok-time.helper";
import { CONFIRMATION_STATUS_META_MAP } from "#/client/shared/helpers/reception-display.helper";

export type AppointmentStepperNodeStatus = "done" | "current" | "upcoming";

export interface AppointmentStepperNode {
	readonly key: "booked" | "confirmed" | "in-service" | "completed";
	readonly stepNumber: number;
	readonly label: string;
	readonly status: AppointmentStepperNodeStatus;
}

export type NextActionButtonKind = "update-confirmation" | "no-show";

export interface StepperAlertActionItem {
	readonly kind: NextActionButtonKind;
	readonly label: string;
	readonly variant:
		| "default"
		| "secondary"
		| "outline"
		| "ghost"
		| "destructive";
}

export interface AppointmentNextActionBanner {
	readonly title: string;
	readonly description: string;
	readonly action: StepperAlertActionItem | null;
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
		isStartingService,
		isCompletingAppointment,
		openDialog,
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
		const isWalkIn = appointment.source === "WALK_IN";
		const activeIndex =
			status === "PENDING_CONFIRMATION"
				? 1
				: status === "CONFIRMED" || status === "IN_SERVICE"
					? 2
					: 4;

		const defs: readonly {
			key: AppointmentStepperNode["key"];
			stepNumber: number;
			label: string;
		}[] = isWalkIn
			? [
					{ key: "booked", stepNumber: 1, label: "เปิดเคส Walk-in" },
					{ key: "confirmed", stepNumber: 2, label: "รับเข้าตรวจ" },
					{ key: "in-service", stepNumber: 3, label: "เข้าตรวจ" },
					{ key: "completed", stepNumber: 4, label: "ปิดเคส" },
				]
			: [
					{ key: "booked", stepNumber: 1, label: "จองนัด" },
					{ key: "confirmed", stepNumber: 2, label: "ยืนยันนัด" },
					{ key: "in-service", stepNumber: 3, label: "เข้าตรวจ" },
					{ key: "completed", stepNumber: 4, label: "ปิดเคส" },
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
		const noConsentNote = !appointment.ownerAppointmentConsent
			? " · เจ้าของสัตว์ไม่ยินยอมรับแจ้งเตือนอัตโนมัติ กรุณาโทรติดต่อโดยตรง"
			: "";

		switch (appointment.bookingStatus) {
			case "PENDING_CONFIRMATION":
				return {
					title: isSameDayAsToday
						? "ขั้นตอนถัดไป: ยืนยันผลติดต่อ"
						: "ขั้นตอนถัดไป: ติดต่อและยืนยันนัดหมาย",
					description: `สถานะติดต่อ: ${confirmationLabel} — กดอัปเดตผลติดต่อทันทีหลังโทรเพื่อไม่ให้ตกหล่น${noConsentNote}`,
					action: {
						kind: "update-confirmation",
						label: "อัปเดตผลติดต่อ",
						variant: "outline",
					},
				};

			case "CONFIRMED": {
				if (isSameDayAsToday) {
					return {
						title: "พร้อมส่งเข้าตรวจ",
						description:
							"ลูกค้ายืนยันนัดเรียบร้อยแล้ว เมื่อพาสัตว์เลี้ยงมาถึงคลินิกกดส่งเข้าตรวจที่แถบด้านล่าง",
						action: {
							kind: "update-confirmation",
							label: "อัปเดตผลติดต่อ",
							variant: "outline",
						},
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
						title: `นัดหมายล่วงหน้า (อีก ${daysAhead} วัน)`,
						description:
							"ยืนยันนัดหมายแล้ว หากลูกค้าขอเปลี่ยนวัน-เวลาสามารถเลื่อนนัดได้ที่แถบด้านล่าง",
						action: {
							kind: "update-confirmation",
							label: "อัปเดตผลติดต่อ",
							variant: "outline",
						},
					};
				}
				return {
					title: "เลยกำหนดเวลานัดหมายแล้ว",
					description: isPastAppointment
						? "เลยวันนัดโดยยังไม่มีการส่งเข้าตรวจ กรุณาเลื่อนนัดใหม่ที่แถบด้านล่างหรือบันทึกไม่มาตามนัด"
						: "กรุณาตรวจสอบสถานะการมาตามนัด",
					action: {
						kind: "no-show",
						label: "บันทึกไม่มาตามนัด",
						variant: "outline",
					},
				};
			}

			case "IN_SERVICE": {
				const isWaitingResults =
					appointment.linkedEncounterStatus === "WAITING_RESULTS";
				return {
					title: isWaitingResults ? "กำลังเข้าตรวจ · รอผลตรวจ" : "กำลังเข้าตรวจ",
					description: isWaitingResults
						? appointment.linkedEncounterNumber
							? `เวชระเบียน ${appointment.linkedEncounterNumber} อยู่ระหว่างรอผลตรวจ สามารถเปิดห้องตรวจเพื่อบันทึกผลต่อ หรือปิดเคสเมื่อเสร็จสมบูรณ์`
							: "อยู่ระหว่างรอผลตรวจ สามารถเปิดห้องตรวจเพื่อบันทึกผลต่อ หรือปิดเคสเมื่อเสร็จสมบูรณ์"
						: appointment.linkedEncounterNumber
							? `สัตว์เลี้ยงกำลังเข้ารับบริการในห้องตรวจ (${appointment.linkedEncounterNumber}) เมื่อเสร็จสิ้นสามารถปิดเคสได้จากแถบด้านล่าง`
							: "สัตว์เลี้ยงกำลังเข้ารับบริการในห้องตรวจ เมื่อเสร็จสิ้นสามารถปิดเคสได้จากแถบด้านล่าง",
					action: null,
				};
			}

			case "COMPLETED":
				return {
					title: "ปิดเคสเรียบร้อยแล้ว",
					description: appointment.linkedEncounterNumber
						? `ดำเนินการและบันทึกเวชระเบียน ${appointment.linkedEncounterNumber} เสร็จสมบูรณ์แล้ว`
						: "นัดหมายนี้ดำเนินการเสร็จสิ้นเรียบร้อยแล้ว",
					action: null,
				};

			case "NO_SHOW":
				return {
					title: "บันทึกไม่มาตามนัด",
					description: [
						appointment.noShowNotes
							? `หมายเหตุ: ${appointment.noShowNotes}`
							: "ลูกค้าไม่มาตามนัดหมาย สามารถสร้างใบนัดใหม่ที่แถบด้านล่างหรือเลื่อนนัดจากเมนูเพิ่มเติม",
						appointment.noShowMarkedAt
							? `บันทึกเมื่อ ${formatThaiDateTimeLabel(appointment.noShowMarkedAt)}`
							: null,
					]
						.filter(Boolean)
						.join(" · "),
					action: null,
				};

			case "RESCHEDULED":
				return {
					title: "ใบนัดนี้ถูกเลื่อนไปยังใบนัดใหม่แล้ว",
					description: appointment.rescheduledToAppointmentNumber
						? `ย้ายไปที่ ${appointment.rescheduledToAppointmentNumber} (ใบนัดเดิมถูกล็อกเป็นแบบอ่านอย่างเดียว)`
						: "ใบนัดเดิมถูกล็อกเป็นแบบอ่านอย่างเดียว",
					action: null,
				};

			case "CANCELLED":
				return {
					title: appointment.cancellationType
						? `ยกเลิกนัดแล้ว (${CANCELLATION_TYPE_LABEL_MAP[appointment.cancellationType]})`
						: "ยกเลิกนัดหมายแล้ว",
					description: [
						appointment.cancellationReason
							? `สาเหตุ: ${appointment.cancellationReason}`
							: "นัดหมายถูกยกเลิกแล้ว สามารถสร้างใบนัดใหม่จากข้อมูลเดิมได้ที่แถบด้านล่าง",
						appointment.cancelledAt
							? `ยกเลิกเมื่อ ${formatThaiDateTimeLabel(appointment.cancelledAt)}`
							: null,
						appointment.cancelledByName?.trim()
							? `โดย ${appointment.cancelledByName.trim()}`
							: null,
					]
						.filter(Boolean)
						.join(" · "),
					action: null,
				};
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
			if (kind === "update-confirmation") {
				openDialog("confirmation");
				return;
			}
			openDialog("no-show");
		},
		[openDialog],
	);

	return {
		hasAppointment: Boolean(appointment),
		isEditMode,
		steps,
		nextAction,
		isActionPending:
			isUpdatingConfirmation || isStartingService || isCompletingAppointment,
		triggerAction,
	};
}
