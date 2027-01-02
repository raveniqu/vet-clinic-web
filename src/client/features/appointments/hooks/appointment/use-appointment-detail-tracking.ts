import { useCallback, useMemo } from "react";
import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import {
	getReminderDeliveryMeta,
	REMINDER_CHANNEL_LABEL_MAP,
	REMINDER_TYPE_LABEL_MAP,
} from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { formatThaiDateTimeLabel } from "#/client/shared/helpers/bangkok-time.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import type {
	AppointmentReminderChannelDto,
	AppointmentReminderDeliveryStatusDto,
} from "#/shared/schemas/appointments/appointment-enums.schema";

export type TrackingTimelineEntryKind = "REMINDER" | "BLOCKED" | "SYSTEM";

export type TrackingTimelineIconKind =
	| "line"
	| "phone"
	| "blocked"
	| "created"
	| "confirmed"
	| "in-service"
	| "completed"
	| "cancelled"
	| "no-show"
	| "updated";

export interface TrackingTimelineEntry {
	readonly key: string;
	readonly kind: TrackingTimelineEntryKind;
	readonly iconKind: TrackingTimelineIconKind;
	readonly sortMs: number;
	readonly title: string;
	readonly description: string;
	readonly timestampLabel: string;
	readonly actorLabel: string | null;
	readonly channel: AppointmentReminderChannelDto | null;
	readonly channelLabel: string | null;
	readonly deliveryStatus: AppointmentReminderDeliveryStatusDto | null;
	readonly deliveryLabel: string | null;
	readonly deliveryTone:
		| "warning"
		| "info"
		| "success"
		| "negative"
		| "ghost"
		| null;
	readonly lastError: string | null;
}

export function useAppointmentDetailTracking() {
	const {
		appointment,
		appointmentReminders,
		linkedFollowUp,
		linkedVaccinePlan,
		allowedActions,
		openDialog,
		handleOpenAppointmentById,
	} = useAppointmentDetailContext();

	const linksView = useMemo(() => {
		if (!appointment) return null;

		return {
			rescheduledFromId: appointment.rescheduledFromAppointmentId,
			rescheduledFromNumber: appointment.rescheduledFromAppointmentNumber,
			rescheduledToId: appointment.rescheduledToAppointmentId,
			rescheduledToNumber: appointment.rescheduledToAppointmentNumber,
			followUp: linkedFollowUp
				? {
						followUpId: linkedFollowUp.followUpId,
						encounterNumber: linkedFollowUp.encounterNumber,
						recommendedDateLabel: formatThaiShortDate(
							linkedFollowUp.recommendedDate,
						),
						reason: linkedFollowUp.reason,
					}
				: null,
			vaccinePlan: linkedVaccinePlan
				? {
						vaccinationPlanId: linkedVaccinePlan.vaccinationPlanId,
						itemName: linkedVaccinePlan.itemName,
						doseSequence: linkedVaccinePlan.doseSequence,
						plannedDueDateLabel: formatThaiShortDate(
							linkedVaccinePlan.plannedDueDate,
						),
					}
				: null,
		};
	}, [appointment, linkedFollowUp, linkedVaccinePlan]);

	const { scheduledReminders, timeline } = useMemo<{
		scheduledReminders: readonly TrackingTimelineEntry[];
		timeline: readonly TrackingTimelineEntry[];
	}>(() => {
		if (!appointment) {
			return { scheduledReminders: [], timeline: [] };
		}

		const pendingItems: TrackingTimelineEntry[] = [];
		const historyItems: TrackingTimelineEntry[] = [];

		for (const reminder of appointmentReminders) {
			const channelLabel = REMINDER_CHANNEL_LABEL_MAP[reminder.channel];
			const deliveryMeta = getReminderDeliveryMeta(
				reminder.channel,
				reminder.deliveryStatus,
			);

			if (reminder.deliveryStatus === "BLOCKED_NO_CONSENT") {
				historyItems.push({
					key: `reminder-${reminder.reminderId}`,
					kind: "BLOCKED",
					iconKind: "blocked",
					sortMs: Date.parse(reminder.createdAt) || 0,
					title: `ระงับการแจ้งเตือน ${channelLabel} อัตโนมัติ`,
					description: "ลูกค้าไม่รับข้อความ",
					timestampLabel: formatThaiDateTimeLabel(reminder.createdAt),
					actorLabel: null,
					channel: reminder.channel,
					channelLabel,
					deliveryStatus: reminder.deliveryStatus,
					deliveryLabel: deliveryMeta.label,
					deliveryTone: deliveryMeta.tone,
					lastError: null,
				});
				continue;
			}

			if (reminder.deliveryStatus === "PENDING") {
				pendingItems.push({
					key: `reminder-${reminder.reminderId}`,
					kind: "REMINDER",
					iconKind: reminder.channel === "LINE_OA" ? "line" : "phone",
					sortMs: Date.parse(reminder.scheduledAt) || 0,
					title: REMINDER_TYPE_LABEL_MAP[reminder.reminderType],
					description: reminder.messageContent,
					timestampLabel: `กำหนดส่ง ${formatThaiDateTimeLabel(reminder.scheduledAt)}`,
					actorLabel: null,
					channel: reminder.channel,
					channelLabel,
					deliveryStatus: reminder.deliveryStatus,
					deliveryLabel: deliveryMeta.label,
					deliveryTone: deliveryMeta.tone,
					lastError: null,
				});
				continue;
			}

			const eventIso = reminder.sentAt ?? reminder.createdAt;
			const cleanError =
				reminder.lastError && reminder.lastError !== reminder.messageContent
					? reminder.lastError
					: null;

			historyItems.push({
				key: `reminder-${reminder.reminderId}`,
				kind: "REMINDER",
				iconKind: reminder.channel === "LINE_OA" ? "line" : "phone",
				sortMs: Date.parse(eventIso) || 0,
				title: REMINDER_TYPE_LABEL_MAP[reminder.reminderType],
				description: reminder.messageContent,
				timestampLabel: formatThaiDateTimeLabel(eventIso),
				actorLabel: reminder.sentByName,
				channel: reminder.channel,
				channelLabel,
				deliveryStatus: reminder.deliveryStatus,
				deliveryLabel: deliveryMeta.label,
				deliveryTone: deliveryMeta.tone,
				lastError: cleanError,
			});
		}

		historyItems.push({
			key: "sys-created",
			kind: "SYSTEM",
			iconKind: "created",
			sortMs: Date.parse(appointment.createdAt) || 0,
			title: appointment.source === "WALK_IN" ? "เปิดเคส Walk-in" : "สร้างนัดหมาย",
			description:
				appointment.source === "WALK_IN" ? "" : appointment.appointmentNumber,
			timestampLabel: formatThaiDateTimeLabel(appointment.createdAt),
			actorLabel: null,
			channel: null,
			channelLabel: null,
			deliveryStatus: null,
			deliveryLabel: null,
			deliveryTone: null,
			lastError: null,
		});

		if (appointment.confirmedAt) {
			historyItems.push({
				key: "sys-confirmed",
				kind: "SYSTEM",
				iconKind: "confirmed",
				sortMs: Date.parse(appointment.confirmedAt) || 0,
				title: "ยืนยันนัดหมาย",
				description: "ลูกค้ายืนยันมาตามนัด",
				timestampLabel: formatThaiDateTimeLabel(appointment.confirmedAt),
				actorLabel: null,
				channel: null,
				channelLabel: null,
				deliveryStatus: null,
				deliveryLabel: null,
				deliveryTone: null,
				lastError: null,
			});
		}

		if (appointment.inServiceAt) {
			historyItems.push({
				key: "sys-in-service",
				kind: "SYSTEM",
				iconKind: "in-service",
				sortMs: Date.parse(appointment.inServiceAt) || 0,
				title: "ส่งเข้าตรวจ",
				description: appointment.linkedEncounterNumber
					? `เปิด ${appointment.linkedEncounterNumber}`
					: "",
				timestampLabel: formatThaiDateTimeLabel(appointment.inServiceAt),
				actorLabel: null,
				channel: null,
				channelLabel: null,
				deliveryStatus: null,
				deliveryLabel: null,
				deliveryTone: null,
				lastError: null,
			});
		}

		if (appointment.completedAt) {
			historyItems.push({
				key: "sys-completed",
				kind: "SYSTEM",
				iconKind: "completed",
				sortMs: Date.parse(appointment.completedAt) || 0,
				title: "ปิดเคส",
				description: appointment.linkedEncounterNumber
					? `ปิด ${appointment.linkedEncounterNumber}`
					: "",
				timestampLabel: formatThaiDateTimeLabel(appointment.completedAt),
				actorLabel: null,
				channel: null,
				channelLabel: null,
				deliveryStatus: null,
				deliveryLabel: null,
				deliveryTone: null,
				lastError: null,
			});
		}

		if (appointment.cancelledAt) {
			historyItems.push({
				key: "sys-cancelled",
				kind: "SYSTEM",
				iconKind: "cancelled",
				sortMs: Date.parse(appointment.cancelledAt) || 0,
				title: "ยกเลิกนัดหมาย",
				description: appointment.cancellationReason ?? "",
				timestampLabel: formatThaiDateTimeLabel(appointment.cancelledAt),
				actorLabel: appointment.cancelledByName?.trim() || null,
				channel: null,
				channelLabel: null,
				deliveryStatus: null,
				deliveryLabel: null,
				deliveryTone: null,
				lastError: null,
			});
		}

		if (appointment.noShowMarkedAt) {
			historyItems.push({
				key: "sys-no-show",
				kind: "SYSTEM",
				iconKind: "no-show",
				sortMs: Date.parse(appointment.noShowMarkedAt) || 0,
				title: "บันทึกไม่มาตามนัด",
				description: appointment.noShowNotes ?? "",
				timestampLabel: formatThaiDateTimeLabel(appointment.noShowMarkedAt),
				actorLabel: null,
				channel: null,
				channelLabel: null,
				deliveryStatus: null,
				deliveryLabel: null,
				deliveryTone: null,
				lastError: null,
			});
		}

		if (
			appointment.updatedAt &&
			appointment.updatedAt !== appointment.createdAt &&
			appointment.updatedAt !== appointment.confirmedAt &&
			appointment.updatedAt !== appointment.inServiceAt &&
			appointment.updatedAt !== appointment.completedAt &&
			appointment.updatedAt !== appointment.cancelledAt &&
			appointment.updatedAt !== appointment.noShowMarkedAt
		) {
			historyItems.push({
				key: "sys-updated",
				kind: "SYSTEM",
				iconKind: "updated",
				sortMs: Date.parse(appointment.updatedAt) || 0,
				title: "แก้ไขข้อมูลล่าสุด",
				description: "",
				timestampLabel: formatThaiDateTimeLabel(appointment.updatedAt),
				actorLabel: null,
				channel: null,
				channelLabel: null,
				deliveryStatus: null,
				deliveryLabel: null,
				deliveryTone: null,
				lastError: null,
			});
		}

		return {
			scheduledReminders: pendingItems.sort((a, b) => a.sortMs - b.sortMs),
			timeline: historyItems.sort((a, b) => b.sortMs - a.sortMs),
		};
	}, [appointment, appointmentReminders]);

	const openRescheduledFrom = useCallback(() => {
		if (!linksView?.rescheduledFromId) return;
		handleOpenAppointmentById(linksView.rescheduledFromId);
	}, [handleOpenAppointmentById, linksView?.rescheduledFromId]);

	const openRescheduledTo = useCallback(() => {
		if (!linksView?.rescheduledToId) return;
		handleOpenAppointmentById(linksView.rescheduledToId);
	}, [handleOpenAppointmentById, linksView?.rescheduledToId]);

	const handleOpenReminderDialog = useCallback(() => {
		openDialog("reminder");
	}, [openDialog]);

	return {
		hasAppointment: linksView !== null,
		linksView,
		hasAnyLink: Boolean(
			linksView &&
				(linksView.rescheduledFromId ||
					linksView.rescheduledToId ||
					linksView.followUp ||
					linksView.vaccinePlan),
		),
		scheduledReminders,
		timeline,
		canSendReminder: allowedActions.canSendReminder,
		handleOpenReminderDialog,
		openRescheduledFrom,
		openRescheduledTo,
	};
}
