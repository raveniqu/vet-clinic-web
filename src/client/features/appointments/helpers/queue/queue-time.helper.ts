import type { QueueTimelineView } from "#/client/features/appointments/models/queue/queue-board.model";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import type { QueueEntryDto } from "#/shared/schemas/queues/queue-responses.schema";

const THAI_TIME_FORMATTER = new Intl.DateTimeFormat("th-TH", {
	hour: "2-digit",
	minute: "2-digit",
	hour12: false,
	timeZone: "Asia/Bangkok",
});

export function getElapsedMinutes(
	fromIso: string,
	toIso: string,
): number | null {
	const fromMs = new Date(fromIso).getTime();
	const toMs = new Date(toIso).getTime();
	if (Number.isNaN(fromMs) || Number.isNaN(toMs)) return null;
	return Math.max(0, Math.round((toMs - fromMs) / 60_000));
}

export function formatElapsedDuration(
	fromIso: string,
	toIso: string,
	prefix = "",
): string {
	const diffMinutes = getElapsedMinutes(fromIso, toIso);
	if (diffMinutes === null) return "—";
	if (diffMinutes === 0) {
		return prefix ? `${prefix} < 1 นาที` : "เพิ่งเข้ามา";
	}
	if (diffMinutes < 60) {
		return prefix ? `${prefix} ${diffMinutes} นาที` : `${diffMinutes} นาที`;
	}

	const hours = Math.floor(diffMinutes / 60);
	const mins = diffMinutes % 60;
	const durationText = mins > 0 ? `${hours} ชม. ${mins} นาที` : `${hours} ชม.`;
	return prefix ? `${prefix} ${durationText}` : durationText;
}

export function formatThaiShortTime(isoDateTime: string | null): string {
	if (!isoDateTime) return "—";
	const parsed = new Date(isoDateTime);
	if (Number.isNaN(parsed.getTime())) return "—";
	return THAI_TIME_FORMATTER.format(parsed);
}

export function formatThaiTimeLabel(isoDateTime: string | null): string {
	const formatted = formatThaiShortTime(isoDateTime);
	return formatted === "—" ? "—" : `${formatted} น.`;
}

export function formatThaiTimeRange(startIso: string, endIso: string): string {
	const start = formatThaiShortTime(startIso);
	const end = formatThaiShortTime(endIso);
	if (start === "—" || end === "—") return "—";
	return `${start}–${end} น.`;
}

export function formatThaiDateTimeLabel(isoDateTime: string | null): string {
	if (!isoDateTime) return "—";
	const datePart = formatThaiShortDate(isoDateTime, "—");
	const timePart = formatThaiTimeLabel(isoDateTime);
	if (datePart === "—" || timePart === "—") return "—";
	return `${datePart} · ${timePart}`;
}

export function getArrivalVarianceMeta(
	scheduledStartAt: string,
	arrivedAt: string,
): {
	label: string;
	tone: "info" | "success" | "warning";
} {
	const startMs = new Date(scheduledStartAt).getTime();
	const arrivedMs = new Date(arrivedAt).getTime();
	if (Number.isNaN(startMs) || Number.isNaN(arrivedMs)) {
		return { label: "มาถึงแล้ว", tone: "info" };
	}
	const diffMinutes = Math.round((arrivedMs - startMs) / 60_000);
	if (diffMinutes <= -5) {
		return {
			label: `มาก่อนนัด ${Math.abs(diffMinutes)} นาที`,
			tone: "info",
		};
	}
	if (diffMinutes > 10) {
		return {
			label: `มาช้ากว่านัด ${diffMinutes} นาที`,
			tone: "warning",
		};
	}
	return { label: "มาตรงเวลานัด", tone: "success" };
}

export function buildQueueTimelineView(
	entry: QueueEntryDto,
	simulatedNowIso: string,
): QueueTimelineView {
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

	return {
		queueDateLabel: formatThaiShortDate(entry.queueDate, entry.queueDate),
		waitMetricTitle,
		waitLabel,
		examDurationLabel,
		totalVisitLabel,
		steps: [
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
		],
	};
}
