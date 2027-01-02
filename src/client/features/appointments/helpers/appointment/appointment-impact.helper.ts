import { formatThaiWeekdayShort } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import { getScheduleExceptionTypeLabel } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import type {
	AppointmentImpactedFilterCriteria,
	AppointmentImpactedItemView,
	ImpactedAppointmentDateGroup,
} from "#/client/features/appointments/models/appointment/appointment-impacted.model";
import {
	getClinicClosuresForDate,
	getClinicExceptionsForDate,
	SURGERY_BLOCK_COMPATIBLE_APPOINTMENT_TYPES,
} from "#/client/shared/helpers/appointment-slot-availability.helper";
import { addDaysToIsoDate } from "#/client/shared/helpers/bangkok-time.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import type { AppointmentCancellationTypeDto } from "#/shared/schemas/appointments/appointment-enums.schema";
import type {
	AppointmentItemDto,
	ClinicScheduleExceptionDto,
} from "#/shared/schemas/appointments/appointment-responses.schema";
import type { ClinicClosureDto } from "#/shared/schemas/core/core-responses.schema";

export type AppointmentImpactKind = "CLINIC_CLOSURE" | "SCHEDULE_BLOCK";

export interface ImpactedAppointmentItem {
	readonly appointment: AppointmentItemDto;
	readonly impactKind: AppointmentImpactKind;
	readonly conflictTitle: string;
	readonly conflictReason: string;
	readonly suggestedCancellationType: AppointmentCancellationTypeDto;
	readonly defaultCancelReason: string;
}

function timestampsOverlap(
	aStartMs: number,
	aEndMs: number,
	bStartMs: number,
	bEndMs: number,
): boolean {
	return aStartMs < bEndMs && bStartMs < aEndMs;
}

function isPreVisitAppointmentEligible(
	appointment: AppointmentItemDto,
	todayIso: string,
): boolean {
	if (appointment.appointmentDate < todayIso) {
		return false;
	}
	return (
		appointment.bookingStatus === "PENDING_CONFIRMATION" ||
		appointment.bookingStatus === "CONFIRMED"
	);
}

export function findAllImpactedAppointments(params: {
	todayIso: string;
	appointments: readonly AppointmentItemDto[];
	closures: readonly ClinicClosureDto[];
	scheduleExceptions: readonly ClinicScheduleExceptionDto[];
}): readonly ImpactedAppointmentItem[] {
	const eligible = params.appointments
		.filter((apt) => isPreVisitAppointmentEligible(apt, params.todayIso))
		.sort(
			(a, b) =>
				a.appointmentDate.localeCompare(b.appointmentDate) ||
				Date.parse(a.scheduledStartAt) - Date.parse(b.scheduledStartAt),
		);

	const impacted: ImpactedAppointmentItem[] = [];

	for (const appointment of eligible) {
		const aptStartMs = Date.parse(appointment.scheduledStartAt);
		const aptEndMs = Date.parse(appointment.scheduledEndAt);

		const dayClosures = getClinicClosuresForDate(
			appointment.appointmentDate,
			params.closures,
		);
		const matchingClosure = dayClosures.find((closure) =>
			timestampsOverlap(
				aptStartMs,
				aptEndMs,
				Date.parse(closure.startAt),
				Date.parse(closure.endAt),
			),
		);
		if (matchingClosure) {
			impacted.push({
				appointment,
				impactKind: "CLINIC_CLOSURE",
				conflictTitle: `คลินิกปิดทำการ: ${matchingClosure.closureName}`,
				conflictReason:
					matchingClosure.closureReason ??
					"วัน/เวลาที่นัดไว้ตรงกับวันปิดทำการคลินิก กรุณาเลื่อนนัดหรือยกเลิกนัดหมาย",
				suggestedCancellationType: "CLINIC_CLOSURE",
				defaultCancelReason: `คลินิกปิดทำการ (${matchingClosure.closureName})`,
			});
			continue;
		}

		const exceptions = getClinicExceptionsForDate(
			appointment.appointmentDate,
			params.scheduleExceptions,
		);
		const blockingException = exceptions.find((exc) => {
			if (exc.exceptionType === "EXTRA_OPEN_SLOT") return false;
			if (
				exc.exceptionType === "SURGERY_BLOCK" &&
				SURGERY_BLOCK_COMPATIBLE_APPOINTMENT_TYPES.has(
					appointment.appointmentType,
				)
			) {
				return false;
			}
			return timestampsOverlap(
				aptStartMs,
				aptEndMs,
				Date.parse(exc.startAt),
				Date.parse(exc.endAt),
			);
		});

		if (blockingException) {
			const typeLabel = getScheduleExceptionTypeLabel(
				blockingException.exceptionType,
			);

			impacted.push({
				appointment,
				impactKind: "SCHEDULE_BLOCK",
				conflictTitle: `ชน${typeLabel}`,
				conflictReason:
					blockingException.reason ??
					"ตารางเวลาคลินิกถูกกันช่วงเวลาพิเศษทับซ้อนกับนัดหมายนี้",
				suggestedCancellationType: "PROVIDER_UNAVAILABLE",
				defaultCancelReason: blockingException.reason
					? `${typeLabel}: ${blockingException.reason}`
					: `${typeLabel}ของคลินิก`,
			});
		}
	}

	return impacted;
}

export function getImpactedCauseLabel(kind: AppointmentImpactKind): string {
	switch (kind) {
		case "CLINIC_CLOSURE":
			return "คลินิกปิดทำการ";
		case "SCHEDULE_BLOCK":
			return "บล็อกเวลาพิเศษ";
	}
}

export function matchesImpactedFilters(
	item: ImpactedAppointmentItem,
	filters: AppointmentImpactedFilterCriteria,
): boolean {
	if (filters.causeFilter === "CLINIC_CLOSURE") {
		if (item.impactKind !== "CLINIC_CLOSURE") return false;
	} else if (filters.causeFilter === "CLINIC_EXCEPTION") {
		if (item.impactKind !== "SCHEDULE_BLOCK") return false;
	}

	if (filters.pdpaPhoneOnly && item.appointment.ownerAppointmentConsent) {
		return false;
	}

	return true;
}

export function formatImpactedDateGroupLabel(
	isoDate: string,
	todayIso: string,
): string {
	const shortDate = formatThaiShortDate(isoDate);
	if (isoDate === todayIso) {
		return `วันนี้ (${shortDate})`;
	}
	if (isoDate === addDaysToIsoDate(todayIso, 1)) {
		return `พรุ่งนี้ (${shortDate})`;
	}
	return `${formatThaiWeekdayShort(isoDate)} ${shortDate}`;
}

export function groupImpactedAppointmentsByDate(
	items: readonly AppointmentImpactedItemView[],
	todayIso: string,
): readonly ImpactedAppointmentDateGroup[] {
	const groups: ImpactedAppointmentDateGroup[] = [];
	const groupMap = new Map<string, AppointmentImpactedItemView[]>();

	for (const item of items) {
		const existing = groupMap.get(item.appointmentDate);
		if (existing) {
			existing.push(item);
		} else {
			groupMap.set(item.appointmentDate, [item]);
		}
	}

	for (const [isoDate, groupItems] of groupMap) {
		groups.push({
			isoDate,
			groupLabel: formatImpactedDateGroupLabel(isoDate, todayIso),
			isToday: isoDate === todayIso,
			items: groupItems,
		});
	}

	return groups;
}
