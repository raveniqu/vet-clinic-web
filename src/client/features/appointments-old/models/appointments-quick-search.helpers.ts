import {
	getBookingStatusMeta,
	getAppointmentTypeLabel as getSharedAppointmentTypeLabel,
} from "#/client/features/appointments-old/models/appointment-transitions.helpers";
import {
	formatThaiTimeRange,
	getPriorityLabel,
	getQueueStatusLabel,
} from "#/client/features/appointments-old/models/queue.helpers";
import type { QueueEntryItem } from "#/client/features/appointments-old/models/queue.model";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import type {
	AppointmentItemDto,
	AppointmentVetSummaryDto,
} from "#/shared/schemas/appointments-old.schema";
import type { CoreSpeciesGroupDto } from "#/shared/schemas/core/core-enums.schema";

export type QuickSearchHit =
	| {
			readonly id: string;
			readonly kind: "QUEUE";
			readonly queueEntryId: number;
			readonly codeLabel: string;
			readonly titleLabel: string;
			readonly subtitleLabel: string;
			readonly metaLabel: string;
			readonly speciesGroup: CoreSpeciesGroupDto;
			readonly dateLabel: string;
			readonly statusLabel: string;
			readonly statusTone:
				| "success"
				| "info"
				| "warning"
				| "negative"
				| "ghost";
			readonly badgeHint: string | null;
	  }
	| {
			readonly id: string;
			readonly kind: "APPOINTMENT";
			readonly appointmentId: number;
			readonly appointmentDate: string;
			readonly codeLabel: string;
			readonly titleLabel: string;
			readonly subtitleLabel: string;
			readonly metaLabel: string;
			readonly speciesGroup: CoreSpeciesGroupDto;
			readonly dateLabel: string;
			readonly statusLabel: string;
			readonly statusTone:
				| "success"
				| "info"
				| "warning"
				| "negative"
				| "ghost";
			readonly badgeHint: string | null;
	  };

export interface QuickSearchResultSet {
	readonly hits: readonly QuickSearchHit[];
	readonly totalMatchedCount: number;
	readonly isFiltered: boolean;
}

const MAX_QUICK_SEARCH_HITS = 12;
const DEFAULT_HIGHLIGHT_HITS = 8;

function resolveQueueStatusTone(
	status: QueueEntryItem["queueStatus"],
): QuickSearchHit["statusTone"] {
	switch (status) {
		case "IN_SERVICE":
		case "COMPLETED":
			return "success";
		case "WAITING":
			return "info";
		case "ON_HOLD":
		case "SKIPPED":
			return "warning";
		case "CANCELLED":
			return "negative";
	}
}

function getRelativeDayLabel(isoDate: string, todayIso: string): string {
	if (isoDate === todayIso) return "วันนี้";
	return formatThaiShortDate(isoDate, isoDate);
}

function isInactiveQueueStatus(status: QueueEntryItem["queueStatus"]): boolean {
	return status === "COMPLETED" || status === "CANCELLED";
}

function isInactiveAppointmentStatus(
	status: AppointmentItemDto["bookingStatus"],
): boolean {
	return (
		status === "COMPLETED" ||
		status === "CANCELLED" ||
		status === "NO_SHOW" ||
		status === "RESCHEDULED"
	);
}

function matchesTextOrDigits(
	queryLower: string,
	queryDigits: string,
	fields: readonly (string | null | undefined)[],
	phoneNumber?: string | null,
): boolean {
	const haystack = fields.filter(Boolean).join(" ").toLowerCase();
	if (haystack.includes(queryLower)) {
		return true;
	}
	if (queryDigits.length >= 3 && phoneNumber) {
		const normalizedPhone = phoneNumber.replace(/\D/g, "");
		if (normalizedPhone.includes(queryDigits)) {
			return true;
		}
	}
	return false;
}

function compareAppointmentRelevance(
	a: AppointmentItemDto,
	b: AppointmentItemDto,
	todayIso: string,
): number {
	const aInactive = isInactiveAppointmentStatus(a.bookingStatus) ? 1 : 0;
	const bInactive = isInactiveAppointmentStatus(b.bookingStatus) ? 1 : 0;
	if (aInactive !== bInactive) return aInactive - bInactive;

	const aBucket =
		a.appointmentDate === todayIso ? 0 : a.appointmentDate > todayIso ? 1 : 2;
	const bBucket =
		b.appointmentDate === todayIso ? 0 : b.appointmentDate > todayIso ? 1 : 2;
	if (aBucket !== bBucket) return aBucket - bBucket;

	if (aBucket === 2) {
		// Past appointments: most recent first
		const dateCmp = b.appointmentDate.localeCompare(a.appointmentDate);
		if (dateCmp !== 0) return dateCmp;
	} else {
		// Today & future appointments: earliest first
		const dateCmp = a.appointmentDate.localeCompare(b.appointmentDate);
		if (dateCmp !== 0) return dateCmp;
	}

	return a.scheduledStartAt.localeCompare(b.scheduledStartAt);
}

export function searchAppointmentsAndQueues(params: {
	query: string;
	todayIso: string;
	appointments: readonly AppointmentItemDto[];
	queueEntries: readonly QueueEntryItem[];
	vets: readonly AppointmentVetSummaryDto[];
}): QuickSearchResultSet {
	const trimmed = params.query.trim();
	const queryLower = trimmed.toLowerCase();
	const queryDigits = trimmed.replace(/\D/g, "");

	const vetShortById = new Map<number, string>();
	for (const vet of params.vets) {
		vetShortById.set(vet.employeeId, vet.shortName);
	}

	const getVetName = (vetId: number | null) =>
		vetId === null ? "ยังไม่ระบุหมอ" : (vetShortById.get(vetId) ?? "สัตวแพทย์");

	if (!trimmed) {
		const activeQueues = params.queueEntries.filter(
			(item) => !isInactiveQueueStatus(item.queueStatus),
		);
		const sortedAppointments = [...params.appointments].sort((a, b) =>
			compareAppointmentRelevance(a, b, params.todayIso),
		);

		const queueHits: QuickSearchHit[] = activeQueues
			.slice(0, 3)
			.map((entry) => ({
				id: `queue-${entry.queueEntryId}`,
				kind: "QUEUE",
				queueEntryId: entry.queueEntryId,
				codeLabel: entry.queueNumber,
				titleLabel: `${entry.petName} · ${entry.ownerName}`,
				subtitleLabel: entry.visitReason,
				metaLabel: `${getVetName(entry.veterinarianId)} · ${entry.petCode}`,
				speciesGroup: entry.speciesGroup,
				dateLabel: "วันนี้",
				statusLabel: getQueueStatusLabel(entry.queueStatus),
				statusTone: resolveQueueStatusTone(entry.queueStatus),
				badgeHint:
					entry.priorityLevel === "NORMAL"
						? null
						: getPriorityLabel(entry.priorityLevel),
			}));

		const remainingSlots = Math.max(
			DEFAULT_HIGHLIGHT_HITS - queueHits.length,
			4,
		);
		const appointmentHits: QuickSearchHit[] = sortedAppointments
			.slice(0, remainingSlots)
			.map((apt) => ({
				id: `apt-${apt.appointmentId}`,
				kind: "APPOINTMENT",
				appointmentId: apt.appointmentId,
				appointmentDate: apt.appointmentDate,
				codeLabel: apt.appointmentNumber,
				titleLabel: `${apt.petName} · ${apt.ownerName}`,
				subtitleLabel: `${getSharedAppointmentTypeLabel(apt.appointmentType)} · ${apt.appointmentReason}`,
				metaLabel: `${formatThaiTimeRange(apt.scheduledStartAt, apt.scheduledEndAt)} · ${getVetName(apt.veterinarianId)}`,
				speciesGroup: apt.speciesGroup,
				dateLabel: getRelativeDayLabel(apt.appointmentDate, params.todayIso),
				statusLabel: getBookingStatusMeta(apt.bookingStatus).label,
				statusTone: getBookingStatusMeta(apt.bookingStatus).tone,
				badgeHint: apt.linkedQueueNumber,
			}));

		const hits = [...queueHits, ...appointmentHits].slice(
			0,
			DEFAULT_HIGHLIGHT_HITS,
		);
		return {
			hits,
			totalMatchedCount: hits.length,
			isFiltered: false,
		};
	}

	const matchedQueues = params.queueEntries
		.filter((entry) =>
			matchesTextOrDigits(
				queryLower,
				queryDigits,
				[
					entry.queueNumber,
					entry.appointmentNumber,
					entry.petName,
					entry.petCode,
					entry.ownerName,
					entry.ownerCode,
					entry.visitReason,
					entry.linkedEncounter?.encounterNumber,
				],
				entry.ownerContact,
			),
		)
		.sort((a, b) => {
			const aInactive = isInactiveQueueStatus(a.queueStatus) ? 1 : 0;
			const bInactive = isInactiveQueueStatus(b.queueStatus) ? 1 : 0;
			if (aInactive !== bInactive) return aInactive - bInactive;
			return a.sequenceNumber - b.sequenceNumber;
		});

	const matchedAppointments = params.appointments
		.filter((apt) =>
			matchesTextOrDigits(
				queryLower,
				queryDigits,
				[
					apt.appointmentNumber,
					apt.linkedQueueNumber,
					apt.petName,
					apt.petCode,
					apt.ownerName,
					apt.ownerCode,
					apt.appointmentReason,
					apt.internalNotes,
				],
				apt.ownerPhone,
			),
		)
		.sort((a, b) => compareAppointmentRelevance(a, b, params.todayIso));

	const queueHits: QuickSearchHit[] = matchedQueues.map((entry) => ({
		id: `queue-${entry.queueEntryId}`,
		kind: "QUEUE",
		queueEntryId: entry.queueEntryId,
		codeLabel: entry.queueNumber,
		titleLabel: `${entry.petName} · ${entry.ownerName}`,
		subtitleLabel: entry.visitReason,
		metaLabel: `${getVetName(entry.veterinarianId)} · ${entry.ownerContact} · ${entry.petCode}`,
		speciesGroup: entry.speciesGroup,
		dateLabel: "คิววันนี้",
		statusLabel: getQueueStatusLabel(entry.queueStatus),
		statusTone: resolveQueueStatusTone(entry.queueStatus),
		badgeHint:
			entry.priorityLevel === "NORMAL"
				? entry.appointmentNumber
				: getPriorityLabel(entry.priorityLevel),
	}));

	const appointmentHits: QuickSearchHit[] = matchedAppointments.map((apt) => ({
		id: `apt-${apt.appointmentId}`,
		kind: "APPOINTMENT",
		appointmentId: apt.appointmentId,
		appointmentDate: apt.appointmentDate,
		codeLabel: apt.appointmentNumber,
		titleLabel: `${apt.petName} · ${apt.ownerName}`,
		subtitleLabel: `${getSharedAppointmentTypeLabel(apt.appointmentType)} · ${apt.appointmentReason}`,
		metaLabel: `${formatThaiTimeRange(apt.scheduledStartAt, apt.scheduledEndAt)} · ${getVetName(apt.veterinarianId)} · ${apt.ownerPhone}`,
		speciesGroup: apt.speciesGroup,
		dateLabel: getRelativeDayLabel(apt.appointmentDate, params.todayIso),
		statusLabel: getBookingStatusMeta(apt.bookingStatus).label,
		statusTone: getBookingStatusMeta(apt.bookingStatus).tone,
		badgeHint: apt.linkedQueueNumber,
	}));

	const combined = [...queueHits, ...appointmentHits];
	return {
		hits: combined.slice(0, MAX_QUICK_SEARCH_HITS),
		totalMatchedCount: combined.length,
		isFiltered: true,
	};
}
