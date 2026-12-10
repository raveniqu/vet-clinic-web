import { useCallback, useMemo } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useQueueBoardContext } from "#/client/features/appointments-old/contexts/queue-board.context";
import { useQueueDetailContext } from "#/client/features/appointments-old/contexts/queue-detail.context";
import {
	formatElapsedDuration,
	formatThaiDateOnlyLabel,
	formatThaiDateTimeLabel,
	formatThaiTimeLabel,
	formatThaiTimeRange,
	getAppointmentServicesTotalMinutes,
	getAppointmentTypeLabel,
	getArrivalVarianceMeta,
	getBookingChannelLabel,
} from "#/client/features/appointments-old/models/queue.helpers";

export function useQueueDetailAppointmentSection() {
	const { entry } = useQueueDetailContext();
	const { closeDetailSheet } = useQueueBoardContext();
	const { openDetailSheet: openAppointmentDetailSheet } =
		useAppointmentsOverlaysContext();

	const appointmentView = useMemo(() => {
		if (entry?.entryType !== "APPOINTMENT" || !entry.appointmentDetails) {
			return null;
		}

		const details = entry.appointmentDetails;
		const variance = getArrivalVarianceMeta(
			details.scheduledStartAt,
			entry.arrivedAt,
		);
		const totalDurationMinutes = getAppointmentServicesTotalMinutes(
			details.services,
		);
		const timeRangeLabel = formatThaiTimeRange(
			details.scheduledStartAt,
			details.scheduledEndAt,
		);

		return {
			appointmentId: entry.appointmentId,
			appointmentDate: details.scheduledStartAt.slice(0, 10),
			appointmentNumber: details.appointmentNumber,
			appointmentTypeLabel: getAppointmentTypeLabel(details.appointmentType),
			timeRangeLabel,
			bookingChannelLabel: getBookingChannelLabel(details.bookingChannel),
			arrivalVariance: variance,
			services: details.services,
			totalDurationMinutes,
			internalNotes: details.internalNotes,
		};
	}, [entry]);

	const handleOpenAppointmentDetail = useCallback(() => {
		if (!appointmentView?.appointmentId) return;
		closeDetailSheet();
		openAppointmentDetailSheet(appointmentView.appointmentId);
	}, [
		appointmentView?.appointmentId,
		closeDetailSheet,
		openAppointmentDetailSheet,
	]);

	return {
		isVisible: appointmentView !== null,
		appointment: appointmentView,
		handleOpenAppointmentDetail,
	};
}

export function useQueueDetailTimelineSection() {
	const { entry, simulatedNowIso } = useQueueDetailContext();

	const timelineView = useMemo(() => {
		if (!entry) return null;

		const waitEndIso =
			entry.serviceStartedAt ??
			(entry.queueStatus === "CANCELLED" ? entry.updatedAt : simulatedNowIso);
		const waitLabel = formatElapsedDuration(entry.arrivedAt, waitEndIso);

		const waitMetricTitle =
			entry.queueStatus === "CANCELLED"
				? "รอก่อนยกเลิก"
				: entry.serviceStartedAt
					? "เวลารอจนเข้าตรวจ"
					: "เวลารอปัจจุบัน";

		const examDurationLabel = entry.serviceStartedAt
			? formatElapsedDuration(
					entry.serviceStartedAt,
					entry.completedAt ?? simulatedNowIso,
				)
			: null;

		const totalVisitLabel =
			entry.completedAt !== null
				? formatElapsedDuration(entry.arrivedAt, entry.completedAt)
				: null;

		const steps = [
			{
				key: "arrived",
				label: "มาถึงคลินิก",
				timeLabel: formatThaiTimeLabel(entry.arrivedAt),
				iso: entry.arrivedAt,
				isCompleted: true,
				isActive: entry.queueStatus === "WAITING",
			},
			{
				key: "service",
				label: "เข้าห้องตรวจ",
				timeLabel: formatThaiTimeLabel(entry.serviceStartedAt),
				iso: entry.serviceStartedAt,
				isCompleted: entry.serviceStartedAt !== null,
				isActive:
					entry.queueStatus === "IN_SERVICE" || entry.queueStatus === "ON_HOLD",
			},
			{
				key: "completed",
				label: entry.queueStatus === "CANCELLED" ? "ยกเลิกคิว" : "เสร็จสิ้นคิว",
				timeLabel:
					entry.queueStatus === "CANCELLED"
						? formatThaiTimeLabel(entry.updatedAt)
						: formatThaiTimeLabel(entry.completedAt),
				iso:
					entry.queueStatus === "CANCELLED"
						? entry.updatedAt
						: entry.completedAt,
				isCompleted:
					entry.completedAt !== null || entry.queueStatus === "CANCELLED",
				isActive:
					entry.queueStatus === "COMPLETED" ||
					entry.queueStatus === "CANCELLED",
			},
		] as const;

		return {
			queueDateLabel: formatThaiDateOnlyLabel(entry.queueDate),
			waitMetricTitle,
			waitLabel,
			examDurationLabel,
			totalVisitLabel,
			steps,
		};
	}, [entry, simulatedNowIso]);

	return {
		isVisible: timelineView !== null,
		timeline: timelineView,
	};
}

export function useQueueDetailAuditSection() {
	const { entry } = useQueueDetailContext();

	const auditView = useMemo(() => {
		if (!entry) return null;

		const createdAtLabel = formatThaiDateTimeLabel(entry.createdAt);
		const updatedAtLabel = formatThaiDateTimeLabel(entry.updatedAt);

		return {
			queueDateIso: entry.queueDate,
			sequenceNumber: entry.sequenceNumber,
			createdAt: entry.createdAt,
			createdAtLabel,
			createdByName: entry.createdByName,
			updatedAt: entry.updatedAt,
			updatedAtLabel,
			updatedByName: entry.updatedByName ?? entry.createdByName,
		};
	}, [entry]);

	return {
		isVisible: auditView !== null,
		audit: auditView,
	};
}
