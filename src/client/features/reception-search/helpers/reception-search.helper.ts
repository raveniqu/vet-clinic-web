import { formatThaiTimeRange } from "#/client/shared/helpers/bangkok-time.helper";
import {
	formatPhoneNumber,
	formatThaiShortDate,
} from "#/client/shared/helpers/formatters";
import type { ReceptionStatusBadgeTone } from "#/client/shared/helpers/reception-display.helper";
import {
	BOOKING_STATUS_META_MAP,
	getAppointmentSourceLabel,
	getAppointmentTypeLabel,
	getPriorityLabel,
	INACTIVE_BOOKING_STATUSES,
} from "#/client/shared/helpers/reception-display.helper";
import type { AppointmentItemDto } from "#/shared/schemas/appointments/appointment-responses.schema";
import type { CoreSpeciesGroupDto } from "#/shared/schemas/core/core-enums.schema";

export type ReceptionSearchScope = "ALL" | "APPOINTMENTS";

export interface ReceptionSearchHit {
	readonly id: string;
	readonly kind: "APPOINTMENT";
	readonly appointmentId: number;
	readonly appointmentDate: string;
	readonly codeLabel: string;
	readonly titleLabel: string;
	readonly subtitleLabel: string;
	readonly metaLabel: string;
	readonly speciesGroup: CoreSpeciesGroupDto;
	readonly dateBadgeLabel: string;
	readonly isToday: boolean;
	readonly statusLabel: string;
	readonly statusTone: ReceptionStatusBadgeTone;
	readonly badgeHint: string | null;
}

export interface ReceptionSearchResultSet {
	readonly hits: readonly ReceptionSearchHit[];
	readonly totalMatchedCount: number;
	readonly counts: {
		readonly all: number;
		readonly today: number;
	};
	readonly isFiltered: boolean;
}

const DEFAULT_HIGHLIGHT_APPOINTMENT_LIMIT = 10;
const MAX_DISPLAYED_FILTERED_HITS = 24;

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

function mapAppointmentHit(
	appointment: AppointmentItemDto,
	todayIso: string,
): ReceptionSearchHit {
	const typeLabel = getAppointmentTypeLabel(appointment.appointmentType);
	const bookingMeta = BOOKING_STATUS_META_MAP[appointment.bookingStatus];
	const timeLabel = formatThaiTimeRange(
		appointment.scheduledStartAt,
		appointment.scheduledEndAt,
	);
	const serviceNames = appointment.services
		.map((srv) => srv.serviceNameSnapshot)
		.join(", ");

	const badgeHintParts: string[] = [];
	if (appointment.source === "WALK_IN") {
		badgeHintParts.push(getAppointmentSourceLabel(appointment.source));
	}
	if (appointment.priorityLevel !== "NORMAL") {
		badgeHintParts.push(getPriorityLabel(appointment.priorityLevel));
	}
	if (appointment.linkedEncounterNumber) {
		badgeHintParts.push(appointment.linkedEncounterNumber);
	}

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
		metaLabel: `${timeLabel} · ${formatPhoneNumber(appointment.ownerPhone)}`,
		speciesGroup: appointment.speciesGroup,
		dateBadgeLabel: formatAppointmentDateBadge(
			appointment.appointmentDate,
			todayIso,
		),
		isToday: appointment.appointmentDate === todayIso,
		statusLabel: bookingMeta.label,
		statusTone: bookingMeta.tone,
		badgeHint: badgeHintParts.length > 0 ? badgeHintParts.join(" · ") : null,
	};
}

export function searchReceptionAppointments(params: {
	query: string;
	scope: ReceptionSearchScope;
	todayIso: string;
	appointments: readonly AppointmentItemDto[];
}): ReceptionSearchResultSet {
	const trimmed = params.query.trim();
	const queryLower = trimmed.toLowerCase();
	const queryDigits = trimmed.replace(/\D/g, "");

	if (!trimmed) {
		const activeAppointments = params.appointments
			.filter((apt) => !INACTIVE_BOOKING_STATUSES.has(apt.bookingStatus))
			.sort((a, b) => compareAppointmentRelevance(a, b, params.todayIso));
		const todayCount = activeAppointments.filter(
			(apt) => apt.appointmentDate === params.todayIso,
		).length;

		const pool =
			params.scope === "APPOINTMENTS"
				? activeAppointments.filter(
						(apt) => apt.appointmentDate === params.todayIso,
					)
				: activeAppointments;

		return {
			hits: pool
				.slice(0, DEFAULT_HIGHLIGHT_APPOINTMENT_LIMIT)
				.map((apt) => mapAppointmentHit(apt, params.todayIso)),
			totalMatchedCount: pool.length,
			counts: {
				all: activeAppointments.length,
				today: todayCount,
			},
			isFiltered: false,
		};
	}

	const matchedAppointments = params.appointments
		.filter((apt) => {
			const dateText = formatThaiShortDate(apt.appointmentDate, "");
			const serviceText = apt.services
				.map((srv) => srv.serviceNameSnapshot)
				.join(" ");

			return matchesTextOrDigits(
				queryLower,
				queryDigits,
				[
					apt.appointmentNumber,
					apt.linkedEncounterNumber,
					apt.petName,
					apt.petCode,
					apt.ownerName,
					apt.ownerCode,
					apt.appointmentReason,
					apt.internalNotes,
					serviceText,
					dateText,
					apt.appointmentDate,
				],
				apt.ownerPhone,
			);
		})
		.sort((a, b) => compareAppointmentRelevance(a, b, params.todayIso));

	const todayMatches = matchedAppointments.filter(
		(apt) => apt.appointmentDate === params.todayIso,
	);
	const pool =
		params.scope === "APPOINTMENTS" ? todayMatches : matchedAppointments;

	return {
		hits: pool
			.slice(0, MAX_DISPLAYED_FILTERED_HITS)
			.map((apt) => mapAppointmentHit(apt, params.todayIso)),
		totalMatchedCount: pool.length,
		counts: {
			all: matchedAppointments.length,
			today: todayMatches.length,
		},
		isFiltered: true,
	};
}
