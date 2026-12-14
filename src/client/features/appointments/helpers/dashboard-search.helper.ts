import {
	BOOKING_STATUS_META_MAP,
	getAppointmentTypeVisualMeta,
	INACTIVE_BOOKING_STATUSES,
} from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import {
	getPriorityLabel,
	getQueueStatusLabel,
	getQueueStatusTone,
} from "#/client/features/appointments/helpers/queue/queue-status.helper";
import { formatThaiTimeRange } from "#/client/features/appointments/helpers/queue/queue-time.helper";
import {
	formatPhoneNumber,
	formatThaiShortDate,
} from "#/client/shared/helpers/formatters";
import type {
	AppointmentItemDto,
	AppointmentVetSummaryDto,
} from "#/shared/schemas/appointments/appointment-responses.schema";
import type { CoreSpeciesGroupDto } from "#/shared/schemas/core/core-enums.schema";
import type { QueueEntryDto } from "#/shared/schemas/queues/queue-responses.schema";

export type DashboardSearchScope = "ALL" | "APPOINTMENTS" | "QUEUES";

export type DashboardSearchTone =
	| "success"
	| "info"
	| "warning"
	| "negative"
	| "ghost";

interface DashboardSearchHitBase {
	readonly id: string;
	readonly codeLabel: string;
	readonly titleLabel: string;
	readonly subtitleLabel: string;
	readonly metaLabel: string;
	readonly speciesGroup: CoreSpeciesGroupDto;
	readonly dateBadgeLabel: string;
	readonly isToday: boolean;
	readonly statusLabel: string;
	readonly statusTone: DashboardSearchTone;
	readonly badgeHint: string | null;
}

export type DashboardSearchHit =
	| (DashboardSearchHitBase & {
			readonly kind: "APPOINTMENT";
			readonly appointmentId: number;
			readonly appointmentDate: string;
	  })
	| (DashboardSearchHitBase & {
			readonly kind: "QUEUE";
			readonly queueEntryId: number;
	  });

export interface DashboardSearchResultSet {
	readonly hits: readonly DashboardSearchHit[];
	readonly totalMatchedCount: number;
	readonly counts: {
		readonly all: number;
		readonly appointments: number;
		readonly queues: number;
	};
	readonly isFiltered: boolean;
}

const DEFAULT_HIGHLIGHT_APPOINTMENT_LIMIT = 8;
const DEFAULT_HIGHLIGHT_QUEUE_LIMIT = 4;
const MAX_DISPLAYED_FILTERED_HITS = 24;

function isInactiveQueueStatus(status: QueueEntryDto["queueStatus"]): boolean {
	return status === "COMPLETED" || status === "CANCELLED";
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
	const aInactive = INACTIVE_BOOKING_STATUSES.has(a.bookingStatus) ? 1 : 0;
	const bInactive = INACTIVE_BOOKING_STATUSES.has(b.bookingStatus) ? 1 : 0;
	if (aInactive !== bInactive) return aInactive - bInactive;

	const aBucket =
		a.appointmentDate === todayIso ? 0 : a.appointmentDate > todayIso ? 1 : 2;
	const bBucket =
		b.appointmentDate === todayIso ? 0 : b.appointmentDate > todayIso ? 1 : 2;
	if (aBucket !== bBucket) return aBucket - bBucket;

	if (aBucket === 2) {
		const dateCmp = b.appointmentDate.localeCompare(a.appointmentDate);
		if (dateCmp !== 0) return dateCmp;
	} else {
		const dateCmp = a.appointmentDate.localeCompare(b.appointmentDate);
		if (dateCmp !== 0) return dateCmp;
	}

	return a.scheduledStartAt.localeCompare(b.scheduledStartAt);
}

function formatAppointmentDateBadge(isoDate: string, todayIso: string): string {
	if (isoDate === todayIso) return "วันนี้";
	return formatThaiShortDate(isoDate, isoDate);
}

function mapQueueHit(
	entry: QueueEntryDto,
	getVetName: (veterinarianId: number | null) => string,
): DashboardSearchHit {
	return {
		id: `queue-${entry.queueEntryId}`,
		kind: "QUEUE",
		queueEntryId: entry.queueEntryId,
		codeLabel: entry.queueNumber,
		titleLabel: `${entry.petName} · ${entry.ownerName}`,
		subtitleLabel: entry.visitReason || "เข้ารับบริการในระบบคิววันนี้",
		metaLabel: `${getVetName(entry.veterinarianId)} · ${formatPhoneNumber(entry.ownerPhone)} · ${entry.petCode}`,
		speciesGroup: entry.speciesGroup,
		dateBadgeLabel: "คิววันนี้",
		isToday: true,
		statusLabel: getQueueStatusLabel(entry.queueStatus),
		statusTone: getQueueStatusTone(entry.queueStatus),
		badgeHint:
			entry.priorityLevel !== "NORMAL"
				? getPriorityLabel(entry.priorityLevel)
				: (entry.appointmentSummary?.appointmentNumber ?? null),
	};
}

function mapAppointmentHit(
	appointment: AppointmentItemDto,
	todayIso: string,
	getVetName: (veterinarianId: number | null) => string,
): DashboardSearchHit {
	const typeLabel = getAppointmentTypeVisualMeta(
		appointment.appointmentType,
	).label;
	const bookingMeta = BOOKING_STATUS_META_MAP[appointment.bookingStatus];
	const timeLabel = formatThaiTimeRange(
		appointment.scheduledStartAt,
		appointment.scheduledEndAt,
	);
	const serviceNames = appointment.services
		.map((srv) => srv.serviceNameSnapshot)
		.join(", ");

	return {
		id: `apt-${appointment.appointmentId}`,
		kind: "APPOINTMENT",
		appointmentId: appointment.appointmentId,
		appointmentDate: appointment.appointmentDate,
		codeLabel: appointment.appointmentNumber,
		titleLabel: `${appointment.petName} · ${appointment.ownerName}`,
		subtitleLabel: appointment.appointmentReason
			? `${typeLabel} · ${appointment.appointmentReason}`
			: serviceNames
				? `${typeLabel} · ${serviceNames}`
				: typeLabel,
		metaLabel: `${timeLabel} · ${getVetName(appointment.veterinarianId)} · ${formatPhoneNumber(appointment.ownerPhone)}`,
		speciesGroup: appointment.speciesGroup,
		dateBadgeLabel: formatAppointmentDateBadge(
			appointment.appointmentDate,
			todayIso,
		),
		isToday: appointment.appointmentDate === todayIso,
		statusLabel: bookingMeta.label,
		statusTone: bookingMeta.tone,
		badgeHint: appointment.linkedQueueNumber
			? `คิว ${appointment.linkedQueueNumber}`
			: null,
	};
}

function selectScopeHits(params: {
	scope: DashboardSearchScope;
	appointmentHits: readonly DashboardSearchHit[];
	queueHits: readonly DashboardSearchHit[];
	limit: number;
}): {
	readonly hits: readonly DashboardSearchHit[];
	readonly totalMatchedCount: number;
} {
	if (params.scope === "APPOINTMENTS") {
		return {
			hits: params.appointmentHits.slice(0, params.limit),
			totalMatchedCount: params.appointmentHits.length,
		};
	}
	if (params.scope === "QUEUES") {
		return {
			hits: params.queueHits.slice(0, params.limit),
			totalMatchedCount: params.queueHits.length,
		};
	}
	const combined = [...params.appointmentHits, ...params.queueHits];
	return {
		hits: combined.slice(0, params.limit),
		totalMatchedCount: combined.length,
	};
}

export function searchClinicAppointmentsAndQueues(params: {
	query: string;
	scope: DashboardSearchScope;
	todayIso: string;
	appointments: readonly AppointmentItemDto[];
	queueEntries: readonly QueueEntryDto[];
	vets: readonly AppointmentVetSummaryDto[];
}): DashboardSearchResultSet {
	const trimmed = params.query.trim();
	const queryLower = trimmed.toLowerCase();
	const queryDigits = trimmed.replace(/\D/g, "");

	const vetById = new Map<number, AppointmentVetSummaryDto>();
	for (const vet of params.vets) {
		vetById.set(vet.employeeId, vet);
	}
	const getVetName = (vetId: number | null) =>
		vetId === null
			? "ยังไม่ระบุหมอ"
			: (vetById.get(vetId)?.shortName ?? "สัตวแพทย์");

	if (!trimmed) {
		const activeAppointments = params.appointments
			.filter((apt) => !INACTIVE_BOOKING_STATUSES.has(apt.bookingStatus))
			.sort((a, b) => compareAppointmentRelevance(a, b, params.todayIso));

		const activeQueues = [...params.queueEntries]
			.filter((entry) => !isInactiveQueueStatus(entry.queueStatus))
			.sort((a, b) => a.sequenceNumber - b.sequenceNumber);

		const appointmentHits = activeAppointments
			.slice(0, DEFAULT_HIGHLIGHT_APPOINTMENT_LIMIT)
			.map((apt) => mapAppointmentHit(apt, params.todayIso, getVetName));

		const queueHits = activeQueues
			.slice(0, DEFAULT_HIGHLIGHT_QUEUE_LIMIT)
			.map((entry) => mapQueueHit(entry, getVetName));

		const counts = {
			all: activeAppointments.length + activeQueues.length,
			appointments: activeAppointments.length,
			queues: activeQueues.length,
		};

		if (params.scope === "APPOINTMENTS") {
			return {
				hits: appointmentHits,
				totalMatchedCount: counts.appointments,
				counts,
				isFiltered: false,
			};
		}
		if (params.scope === "QUEUES") {
			return {
				hits: queueHits,
				totalMatchedCount: counts.queues,
				counts,
				isFiltered: false,
			};
		}

		// ALL default view keeps active appointments prominent and shows top active queues below
		const combinedDefault = [
			...appointmentHits.slice(0, 6),
			...queueHits.slice(0, 3),
		];
		return {
			hits: combinedDefault,
			totalMatchedCount: counts.all,
			counts,
			isFiltered: false,
		};
	}

	const matchedAppointments = params.appointments
		.filter((apt) => {
			const assignedVet =
				apt.veterinarianId !== null ? vetById.get(apt.veterinarianId) : null;
			const dateText = formatThaiShortDate(apt.appointmentDate, "");
			const serviceText = apt.services
				.map((srv) => srv.serviceNameSnapshot)
				.join(" ");

			return matchesTextOrDigits(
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
					serviceText,
					assignedVet?.fullName,
					assignedVet?.shortName,
					dateText,
					apt.appointmentDate,
				],
				apt.ownerPhone,
			);
		})
		.sort((a, b) => compareAppointmentRelevance(a, b, params.todayIso));

	const matchedQueues = [...params.queueEntries]
		.filter((entry) => {
			const assignedVet =
				entry.veterinarianId !== null
					? vetById.get(entry.veterinarianId)
					: null;
			return matchesTextOrDigits(
				queryLower,
				queryDigits,
				[
					entry.queueNumber,
					entry.appointmentSummary?.appointmentNumber,
					entry.petName,
					entry.petCode,
					entry.ownerName,
					entry.ownerCode,
					entry.visitReason,
					entry.notes,
					assignedVet?.fullName,
					assignedVet?.shortName,
				],
				entry.ownerPhone,
			);
		})
		.sort((a, b) => {
			const aInactive = isInactiveQueueStatus(a.queueStatus) ? 1 : 0;
			const bInactive = isInactiveQueueStatus(b.queueStatus) ? 1 : 0;
			if (aInactive !== bInactive) return aInactive - bInactive;
			return a.sequenceNumber - b.sequenceNumber;
		});

	const appointmentHits = matchedAppointments.map((apt) =>
		mapAppointmentHit(apt, params.todayIso, getVetName),
	);
	const queueHits = matchedQueues.map((entry) =>
		mapQueueHit(entry, getVetName),
	);

	const scoped = selectScopeHits({
		scope: params.scope,
		appointmentHits,
		queueHits,
		limit: MAX_DISPLAYED_FILTERED_HITS,
	});

	return {
		hits: scoped.hits,
		totalMatchedCount: scoped.totalMatchedCount,
		counts: {
			all: appointmentHits.length + queueHits.length,
			appointments: appointmentHits.length,
			queues: queueHits.length,
		},
		isFiltered: true,
	};
}
