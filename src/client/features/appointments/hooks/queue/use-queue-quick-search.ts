import { useCallback, useMemo, useState } from "react";
import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import {
	getBookingStatusLabel,
	getPriorityLabel,
	getQueueStatusLabel,
	getQueueStatusTone,
} from "#/client/features/appointments/helpers/queue/queue-status.helper";
import { formatThaiShortTime } from "#/client/features/appointments/helpers/queue/queue-time.helper";
import { useQueueBoardData } from "#/client/features/appointments/hooks/queue/use-queues";
import type { QueueQuickSearchHit } from "#/client/features/appointments/models/queue/queue-board.model";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function useQueueQuickSearch() {
	const isMobile = useIsMobile();
	const { sortedQueueEntries, todayAppointments, getVetDisplayName } =
		useQueueBoardData();
	const { openQueueDetail, openTodaySheet } = useQueueOverlayContext();

	const [open, setOpen] = useState(false);
	const [query, setQuery] = useState("");

	const results = useMemo<readonly QueueQuickSearchHit[]>(() => {
		const trimmed = query.trim().toLowerCase();

		const queueHits: QueueQuickSearchHit[] = sortedQueueEntries
			.filter((entry) => {
				if (!trimmed) return true;
				return [
					entry.queueNumber,
					entry.petName,
					entry.petCode,
					entry.ownerName,
					entry.ownerPhone,
					entry.visitReason,
					entry.appointmentSummary?.appointmentNumber ?? "",
				].some((field) => field.toLowerCase().includes(trimmed));
			})
			.slice(0, 6)
			.map((entry) => ({
				id: `queue-${entry.queueEntryId}`,
				kind: "QUEUE",
				targetId: entry.queueEntryId,
				codeLabel: entry.queueNumber,
				titleLabel: entry.petName,
				subtitleLabel: `${entry.ownerName} • ${getVetDisplayName(entry.veterinarianId)}`,
				metaLabel: entry.visitReason || "ไม่ได้ระบุอาการเบื้องต้น",
				speciesGroup: entry.speciesGroup,
				statusLabel: getQueueStatusLabel(entry.queueStatus),
				statusTone: getQueueStatusTone(entry.queueStatus),
				badgeHint:
					entry.priorityLevel !== "NORMAL"
						? getPriorityLabel(entry.priorityLevel)
						: null,
			}));

		const aptHits: QueueQuickSearchHit[] = todayAppointments
			.filter((apt) => apt.linkedQueueEntryId === null)
			.filter((apt) => {
				if (!trimmed) return true;
				return [
					apt.appointmentNumber,
					apt.petName,
					apt.petCode,
					apt.ownerName,
					apt.ownerPhone,
					apt.appointmentReason,
				].some((field) => field.toLowerCase().includes(trimmed));
			})
			.slice(0, 4)
			.map((apt) => ({
				id: `apt-${apt.appointmentId}`,
				kind: "APPOINTMENT",
				targetId: apt.appointmentId,
				codeLabel: apt.appointmentNumber,
				titleLabel: apt.petName,
				subtitleLabel: `${apt.ownerName} • นัด ${formatThaiShortTime(apt.scheduledStartAt)}`,
				metaLabel: apt.appointmentReason || "รายการนัดหมายวันนี้",
				speciesGroup: apt.speciesGroup,
				statusLabel: getBookingStatusLabel(apt.bookingStatus),
				statusTone:
					apt.bookingStatus === "CONFIRMED" ||
					apt.bookingStatus === "PENDING_CONFIRMATION"
						? "info"
						: apt.bookingStatus === "NO_SHOW" ||
								apt.bookingStatus === "CANCELLED"
							? "negative"
							: "ghost",
				badgeHint: "รอเช็คอิน",
			}));

		return [...queueHits, ...aptHits];
	}, [getVetDisplayName, query, sortedQueueEntries, todayAppointments]);

	const handleOpenChange = useCallback((nextOpen: boolean) => {
		setOpen(nextOpen);
		if (!nextOpen) {
			setQuery("");
		}
	}, []);

	const handleSelectHit = useCallback(
		(hit: QueueQuickSearchHit) => {
			setOpen(false);
			setQuery("");
			if (hit.kind === "QUEUE") {
				openQueueDetail(hit.targetId);
				return;
			}
			openTodaySheet();
		},
		[openQueueDetail, openTodaySheet],
	);

	return {
		isMobile,
		open,
		handleOpenChange,
		query,
		setQuery,
		results,
		handleSelectHit,
	};
}
