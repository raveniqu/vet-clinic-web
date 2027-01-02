import {
	buildBangkokIsoDateTime,
	formatDateToIsoDate,
	formatMinutesToHhMm,
	getBangkokMinuteOfDay,
	getIsoDayOfWeek,
	parseHhMmToMinutes,
	parseIsoDateToUtcNoon,
} from "#/client/shared/helpers/bangkok-time.helper";
import type {
	AppointmentBookingStatusDto,
	AppointmentSourceDto,
	AppointmentTypeDto,
	ScheduleExceptionTypeDto,
} from "#/shared/schemas/appointments/appointment-enums.schema";
import type {
	AppointmentItemDto,
	ClinicScheduleExceptionDto,
} from "#/shared/schemas/appointments/appointment-responses.schema";
import type { ClosureRecurrenceWeekdayDto } from "#/shared/schemas/core/core-enums.schema";
import type {
	ClinicBusinessHourDto,
	ClinicClosureDto,
} from "#/shared/schemas/core/core-responses.schema";
import type { PetStatusDto } from "#/shared/schemas/pets/pet-enums.schema";

export const SLOT_CALENDAR_START_MINUTE = 8 * 60;
export const SLOT_CALENDAR_END_MINUTE = 21 * 60;

export const ACTIVE_CONFLICT_STATUSES: ReadonlySet<AppointmentBookingStatusDto> =
	new Set(["PENDING_CONFIRMATION", "CONFIRMED", "IN_SERVICE"]);

export const SURGERY_BLOCK_COMPATIBLE_APPOINTMENT_TYPES: ReadonlySet<AppointmentTypeDto> =
	new Set(["SURGERY", "DENTAL"]);

export const SCHEDULE_EXCEPTION_TYPE_LABEL_MAP: Record<
	ScheduleExceptionTypeDto,
	string
> = {
	SURGERY_BLOCK: "กันเวลาผ่าตัด",
	EMERGENCY_BUFFER: "กันเวลาฉุกเฉิน",
	BREAK: "เวลาพัก",
	NO_BOOKING_SLOT: "งดรับนัดชั่วคราว",
	EXTRA_OPEN_SLOT: "เปิดรับนัดเพิ่มพิเศษ",
};

export type SlotConflictCode =
	| "INVALID_RANGE"
	| "PET_DECEASED"
	| "CLINIC_CLOSED"
	| "OUTSIDE_BUSINESS_HOURS"
	| "EXCEPTION_BLOCK"
	| "SLOT_OVERLAP"
	| "PET_OVERLAP";

export interface SlotAvailabilityEvaluation {
	isAvailable: boolean;
	hardConflicts: readonly {
		code: SlotConflictCode;
		message: string;
	}[];
	advisories: readonly string[];
}

export interface PrecomputedSlotDayContext {
	readonly appointmentDate: string;
	readonly closureOccurrences: readonly ClinicClosureOccurrence[];
	readonly businessIntervals:
		| readonly {
				readonly startMinute: number;
				readonly endMinute: number;
		  }[]
		| undefined;
	readonly exceptions: readonly {
		readonly exception: ClinicScheduleExceptionDto;
		readonly startMs: number;
		readonly endMs: number;
		readonly rangeLabel: string;
	}[];
	readonly activeAppointments: readonly {
		readonly appointment: AppointmentItemDto;
		readonly startMinute: number;
		readonly endMinute: number;
	}[];
}

export interface EvaluateSlotAvailabilityInput {
	appointmentDate: string;
	startMinuteOfDay: number;
	endMinuteOfDay: number;
	petId: number | null;
	petStatus?: PetStatusDto | null;
	appointmentType?: AppointmentTypeDto | null;
	source?: AppointmentSourceDto | null;
	ignoreAppointmentId?: number | null;
	businessHours: readonly ClinicBusinessHourDto[] | undefined;
	closures: readonly ClinicClosureDto[];
	scheduleExceptions: readonly ClinicScheduleExceptionDto[];
	appointments: readonly AppointmentItemDto[];
	precomputed?: PrecomputedSlotDayContext;
}

function intervalsOverlap(
	aStart: number,
	aEnd: number,
	bStart: number,
	bEnd: number,
): boolean {
	return aStart < bEnd && bStart < aEnd;
}

function timestampIntervalsOverlap(
	aStartMs: number,
	aEndMs: number,
	bStartMs: number,
	bEndMs: number,
): boolean {
	return aStartMs < bEndMs && bStartMs < aEndMs;
}

export function getClinicBusinessIntervalsForDate(
	isoDate: string,
	businessHours: readonly ClinicBusinessHourDto[],
): readonly { startMinute: number; endMinute: number }[] {
	const dow = getIsoDayOfWeek(isoDate);
	return businessHours
		.filter((item) => item.isOpen && item.dayOfWeek === dow)
		.map((item) => ({
			startMinute: parseHhMmToMinutes(item.openTime),
			endMinute: parseHhMmToMinutes(item.closeTime),
		}));
}

const ISO_DOW_TO_RECURRENCE_WEEKDAY: Readonly<
	Record<number, ClosureRecurrenceWeekdayDto>
> = {
	1: "MO",
	2: "TU",
	3: "WE",
	4: "TH",
	5: "FR",
	6: "SA",
	7: "SU",
};

function parseIsoDateParts(isoDate: string): {
	year: number;
	month: number;
	day: number;
} | null {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
	if (!match) return null;
	return {
		year: Number(match[1]),
		month: Number(match[2]),
		day: Number(match[3]),
	};
}

function getMondayStartMsForIsoDate(isoDate: string): number {
	const date = parseIsoDateToUtcNoon(isoDate);
	const dow = getIsoDayOfWeek(isoDate);
	return Date.UTC(
		date.getUTCFullYear(),
		date.getUTCMonth(),
		date.getUTCDate() - (dow - 1),
	);
}

function matchesWeekdayAndSetPos(
	year: number,
	month: number,
	day: number,
	byweekday: readonly ClosureRecurrenceWeekdayDto[] | undefined,
	bysetpos: number | readonly number[] | undefined,
	fallbackDay: number,
): boolean {
	if (!byweekday || byweekday.length === 0) {
		return day === fallbackDay;
	}
	const isoDate = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
	const targetWeekday = ISO_DOW_TO_RECURRENCE_WEEKDAY[getIsoDayOfWeek(isoDate)];
	if (!targetWeekday || !byweekday.includes(targetWeekday)) {
		return false;
	}
	if (bysetpos === undefined) {
		return true;
	}
	const positions = Array.isArray(bysetpos) ? bysetpos : [bysetpos];
	const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
	const matchedDays: number[] = [];
	for (let candidateDay = 1; candidateDay <= daysInMonth; candidateDay += 1) {
		const candidateIso = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(candidateDay).padStart(2, "0")}`;
		const candidateWeekday =
			ISO_DOW_TO_RECURRENCE_WEEKDAY[getIsoDayOfWeek(candidateIso)];
		if (candidateWeekday && byweekday.includes(candidateWeekday)) {
			matchedDays.push(candidateDay);
		}
	}
	return positions.some((pos) => {
		if (pos === 0) return false;
		const index = pos > 0 ? pos - 1 : matchedDays.length + pos;
		return matchedDays[index] === day;
	});
}

function doesRecurringClosureMatchDate(
	isoDate: string,
	closure: ClinicClosureDto,
): boolean {
	const rule = closure.recurrenceRule;
	if (!rule) return false;

	const startMs = Date.parse(closure.startAt);
	if (Number.isNaN(startMs)) return false;
	const anchorDateIso = formatDateToIsoDate(new Date(startMs));
	if (isoDate < anchorDateIso) return false;
	if (rule.until && isoDate > rule.until) return false;

	const targetParts = parseIsoDateParts(isoDate);
	const anchorParts = parseIsoDateParts(anchorDateIso);
	if (!targetParts || !anchorParts) return false;

	const interval = Math.max(1, rule.interval);

	if (rule.freq === "WEEKLY") {
		const weekDiff = Math.round(
			(getMondayStartMsForIsoDate(isoDate) -
				getMondayStartMsForIsoDate(anchorDateIso)) /
				(7 * 86_400_000),
		);
		if (weekDiff < 0 || weekDiff % interval !== 0) return false;
		const targetWeekday =
			ISO_DOW_TO_RECURRENCE_WEEKDAY[getIsoDayOfWeek(isoDate)];
		const anchorWeekday =
			ISO_DOW_TO_RECURRENCE_WEEKDAY[getIsoDayOfWeek(anchorDateIso)];
		const allowed = rule.byweekday?.length
			? rule.byweekday
			: anchorWeekday
				? [anchorWeekday]
				: [];
		return targetWeekday ? allowed.includes(targetWeekday) : false;
	}

	if (rule.freq === "MONTHLY") {
		const monthDiff =
			(targetParts.year - anchorParts.year) * 12 +
			(targetParts.month - anchorParts.month);
		if (monthDiff < 0 || monthDiff % interval !== 0) return false;
		if (rule.bymonthday?.length) {
			return rule.bymonthday.includes(targetParts.day);
		}
		return matchesWeekdayAndSetPos(
			targetParts.year,
			targetParts.month,
			targetParts.day,
			rule.byweekday,
			rule.bysetpos,
			anchorParts.day,
		);
	}

	const yearDiff = targetParts.year - anchorParts.year;
	if (yearDiff < 0 || yearDiff % interval !== 0) return false;
	const monthMatches = rule.bymonth?.length
		? rule.bymonth.includes(targetParts.month)
		: targetParts.month === anchorParts.month;
	if (!monthMatches) return false;
	if (rule.bymonthday?.length) {
		return rule.bymonthday.includes(targetParts.day);
	}
	return matchesWeekdayAndSetPos(
		targetParts.year,
		targetParts.month,
		targetParts.day,
		rule.byweekday,
		rule.bysetpos,
		anchorParts.day,
	);
}

export interface ClinicClosureOccurrence {
	readonly closure: ClinicClosureDto;
	readonly startMs: number;
	readonly endMs: number;
}

function formatPartsWithYearShift(
	parts: { year: number; month: number; day: number },
	yearOffset: number,
): string {
	const shiftedYear = parts.year + yearOffset;
	const daysInMonth = new Date(
		Date.UTC(shiftedYear, parts.month, 0),
	).getUTCDate();
	const clampedDay = Math.min(parts.day, daysInMonth);
	return `${String(shiftedYear).padStart(4, "0")}-${String(parts.month).padStart(2, "0")}-${String(clampedDay).padStart(2, "0")}`;
}

function findYearlySpanOccurrence(params: {
	isoDate: string;
	closure: ClinicClosureDto;
	dayStartMs: number;
	dayEndMs: number;
}): ClinicClosureOccurrence | null {
	const { isoDate, closure, dayStartMs, dayEndMs } = params;
	const rule = closure.recurrenceRule;
	if (rule?.freq !== "YEARLY") return null;
	if (rule.until && isoDate > rule.until) return null;

	const cStart = Date.parse(closure.startAt);
	const cEnd = Date.parse(closure.endAt);
	if (Number.isNaN(cStart) || Number.isNaN(cEnd)) return null;

	const anchorStartIso = formatDateToIsoDate(new Date(cStart));
	const anchorEndIso = formatDateToIsoDate(new Date(cEnd));
	if (isoDate < anchorStartIso) return null;

	const startParts = parseIsoDateParts(anchorStartIso);
	const endParts = parseIsoDateParts(anchorEndIso);
	const targetParts = parseIsoDateParts(isoDate);
	if (!startParts || !endParts || !targetParts) return null;

	const interval = Math.max(1, rule.interval);
	const yearSpan = Math.max(0, endParts.year - startParts.year);
	const baseOffset = targetParts.year - startParts.year;
	const startMin = getBangkokMinuteOfDay(closure.startAt);
	const endMin = getBangkokMinuteOfDay(closure.endAt);

	const candidateOffsets = new Set([baseOffset - yearSpan, baseOffset]);
	for (const yearOffset of candidateOffsets) {
		if (yearOffset < 0 || yearOffset % interval !== 0) continue;
		const occStartDate = formatPartsWithYearShift(startParts, yearOffset);
		const occEndDate = formatPartsWithYearShift(endParts, yearOffset);
		const occStartMs = Date.parse(
			buildBangkokIsoDateTime(occStartDate, startMin),
		);
		const occEndMs = Date.parse(buildBangkokIsoDateTime(occEndDate, endMin));
		if (timestampIntervalsOverlap(dayStartMs, dayEndMs, occStartMs, occEndMs)) {
			return { closure, startMs: occStartMs, endMs: occEndMs };
		}
	}

	return null;
}

export function getClinicClosureOccurrencesForDate(
	isoDate: string,
	closures: readonly ClinicClosureDto[],
): readonly ClinicClosureOccurrence[] {
	const dayStartMs = Date.parse(`${isoDate}T00:00:00.000+07:00`);
	const dayEndMs = Date.parse(`${isoDate}T23:59:59.999+07:00`);
	const occurrences: ClinicClosureOccurrence[] = [];

	for (const closure of closures) {
		if (closure.status !== "SCHEDULED" && closure.status !== "ACTIVE") {
			continue;
		}
		const cStart = Date.parse(closure.startAt);
		const cEnd = Date.parse(closure.endAt);
		if (timestampIntervalsOverlap(dayStartMs, dayEndMs, cStart, cEnd)) {
			occurrences.push({ closure, startMs: cStart, endMs: cEnd });
			continue;
		}
		if (!closure.isRecurring || !closure.recurrenceRule) {
			continue;
		}

		const rule = closure.recurrenceRule;
		const usesYearlySpan =
			rule.freq === "YEARLY" &&
			!rule.bymonth?.length &&
			!rule.bymonthday?.length &&
			!rule.byweekday?.length;

		if (usesYearlySpan) {
			const spanOccurrence = findYearlySpanOccurrence({
				isoDate,
				closure,
				dayStartMs,
				dayEndMs,
			});
			if (spanOccurrence) {
				occurrences.push(spanOccurrence);
			}
			continue;
		}

		if (doesRecurringClosureMatchDate(isoDate, closure)) {
			const startDateIso = formatDateToIsoDate(new Date(cStart));
			const endDateIso = formatDateToIsoDate(new Date(cEnd));
			const startMin = getBangkokMinuteOfDay(closure.startAt);
			const endMin =
				startDateIso === endDateIso
					? getBangkokMinuteOfDay(closure.endAt)
					: 23 * 60 + 59;
			occurrences.push({
				closure,
				startMs: Date.parse(buildBangkokIsoDateTime(isoDate, startMin)),
				endMs: Date.parse(buildBangkokIsoDateTime(isoDate, endMin)),
			});
		}
	}

	return occurrences;
}

export function getClinicClosuresForDate(
	isoDate: string,
	closures: readonly ClinicClosureDto[],
): readonly ClinicClosureDto[] {
	return getClinicClosureOccurrencesForDate(isoDate, closures).map(
		(occurrence) => occurrence.closure,
	);
}

export function getClinicExceptionsForDate(
	isoDate: string,
	scheduleExceptions: readonly ClinicScheduleExceptionDto[],
): readonly ClinicScheduleExceptionDto[] {
	return scheduleExceptions
		.filter((exc) => exc.status === "ACTIVE" && exc.exceptionDate === isoDate)
		.sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt));
}

function isSurgeryBlockAllowedForType(
	exc: ClinicScheduleExceptionDto,
	appointmentType: AppointmentTypeDto | null | undefined,
): boolean {
	return (
		exc.exceptionType === "SURGERY_BLOCK" &&
		appointmentType != null &&
		SURGERY_BLOCK_COMPATIBLE_APPOINTMENT_TYPES.has(appointmentType)
	);
}

/**
 * Precomputes date-scoped clinic intervals once before evaluating many time slots
 * (e.g., all 30-min slots in the Day view clinic column).
 */
export function prepareSlotDayContext(params: {
	appointmentDate: string;
	businessHours: readonly ClinicBusinessHourDto[] | undefined;
	closures: readonly ClinicClosureDto[];
	scheduleExceptions: readonly ClinicScheduleExceptionDto[];
	appointments: readonly AppointmentItemDto[];
}): PrecomputedSlotDayContext {
	const closureOccurrences = getClinicClosureOccurrencesForDate(
		params.appointmentDate,
		params.closures,
	);
	const businessIntervals =
		params.businessHours !== undefined
			? getClinicBusinessIntervalsForDate(
					params.appointmentDate,
					params.businessHours,
				)
			: undefined;
	const exceptions = getClinicExceptionsForDate(
		params.appointmentDate,
		params.scheduleExceptions,
	).map((exception) => ({
		exception,
		startMs: Date.parse(exception.startAt),
		endMs: Date.parse(exception.endAt),
		rangeLabel: `${formatMinutesToHhMm(getBangkokMinuteOfDay(exception.startAt))}–${formatMinutesToHhMm(getBangkokMinuteOfDay(exception.endAt))}`,
	}));
	const activeAppointments = params.appointments
		.filter(
			(apt) =>
				ACTIVE_CONFLICT_STATUSES.has(apt.bookingStatus) &&
				apt.appointmentDate === params.appointmentDate,
		)
		.map((appointment) => ({
			appointment,
			startMinute: getBangkokMinuteOfDay(appointment.scheduledStartAt),
			endMinute: getBangkokMinuteOfDay(appointment.scheduledEndAt),
		}));

	return {
		appointmentDate: params.appointmentDate,
		closureOccurrences,
		businessIntervals,
		exceptions,
		activeAppointments,
	};
}

/**
 * Pure availability & double-booking rule pipeline shared across Form/DnD/Calendar UI and Mock Store guards.
 */
export function evaluateSlotAvailability(
	input: EvaluateSlotAvailabilityInput,
): SlotAvailabilityEvaluation {
	const hardConflicts: { code: SlotConflictCode; message: string }[] = [];
	const advisories: string[] = [];

	if (input.endMinuteOfDay <= input.startMinuteOfDay) {
		hardConflicts.push({
			code: "INVALID_RANGE",
			message: "เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น",
		});
		return { isAvailable: false, hardConflicts, advisories };
	}

	if (input.petStatus === "DECEASED") {
		hardConflicts.push({
			code: "PET_DECEASED",
			message: "ไม่สามารถจองนัดหมายให้สัตว์เลี้ยงที่เสียชีวิตแล้ว",
		});
	}

	if (input.source === "WALK_IN") {
		return {
			isAvailable: hardConflicts.length === 0,
			hardConflicts,
			advisories,
		};
	}

	const candidateStartMs = Date.parse(
		buildBangkokIsoDateTime(input.appointmentDate, input.startMinuteOfDay),
	);
	const candidateEndMs = Date.parse(
		buildBangkokIsoDateTime(input.appointmentDate, input.endMinuteOfDay),
	);
	const ctx =
		input.precomputed &&
		input.precomputed.appointmentDate === input.appointmentDate
			? input.precomputed
			: undefined;

	// 1. Clinic Closures
	const closureOccurrences =
		ctx?.closureOccurrences ??
		getClinicClosureOccurrencesForDate(input.appointmentDate, input.closures);
	for (const occurrence of closureOccurrences) {
		if (
			timestampIntervalsOverlap(
				candidateStartMs,
				candidateEndMs,
				occurrence.startMs,
				occurrence.endMs,
			)
		) {
			hardConflicts.push({
				code: "CLINIC_CLOSED",
				message: `คลินิกปิดทำการ: ${occurrence.closure.closureName}`,
			});
			break;
		}
	}

	// 2. Clinic Business Hours (skipped when Core Settings business hours could not be loaded)
	const businessIntervals = ctx
		? ctx.businessIntervals
		: input.businessHours !== undefined
			? getClinicBusinessIntervalsForDate(
					input.appointmentDate,
					input.businessHours,
				)
			: undefined;
	if (businessIntervals !== undefined) {
		const fitsBusinessHours = businessIntervals.some(
			(session) =>
				input.startMinuteOfDay >= session.startMinute &&
				input.endMinuteOfDay <= session.endMinute,
		);
		if (!fitsBusinessHours) {
			const sessionLabel =
				businessIntervals.length > 0
					? businessIntervals
							.map(
								(s) =>
									`${formatMinutesToHhMm(s.startMinute)}–${formatMinutesToHhMm(s.endMinute)}`,
							)
							.join(", ")
					: "ปิดทำการทั้งวัน";
			hardConflicts.push({
				code: "OUTSIDE_BUSINESS_HOURS",
				message: `อยู่นอกเวลาทำการคลินิก (${sessionLabel})`,
			});
		}
	}

	// 3. Clinic Schedule Exceptions (SURGERY_BLOCK, BREAK, EMERGENCY_BUFFER, NO_BOOKING_SLOT, EXTRA_OPEN_SLOT)
	const dayExceptions =
		ctx?.exceptions ??
		getClinicExceptionsForDate(
			input.appointmentDate,
			input.scheduleExceptions,
		).map((exception) => ({
			exception,
			startMs: Date.parse(exception.startAt),
			endMs: Date.parse(exception.endAt),
			rangeLabel: `${formatMinutesToHhMm(getBangkokMinuteOfDay(exception.startAt))}–${formatMinutesToHhMm(getBangkokMinuteOfDay(exception.endAt))}`,
		}));

	const blockingException = dayExceptions.find(
		(item) =>
			item.exception.exceptionType !== "EXTRA_OPEN_SLOT" &&
			!isSurgeryBlockAllowedForType(item.exception, input.appointmentType) &&
			timestampIntervalsOverlap(
				candidateStartMs,
				candidateEndMs,
				item.startMs,
				item.endMs,
			),
	);
	if (blockingException) {
		hardConflicts.push({
			code: "EXCEPTION_BLOCK",
			message: `ชนช่วง${SCHEDULE_EXCEPTION_TYPE_LABEL_MAP[blockingException.exception.exceptionType]}${blockingException.exception.reason ? ` (${blockingException.exception.reason})` : ""}`,
		});
	} else {
		const matchingSurgeryBlock = dayExceptions.find(
			(item) =>
				isSurgeryBlockAllowedForType(item.exception, input.appointmentType) &&
				timestampIntervalsOverlap(
					candidateStartMs,
					candidateEndMs,
					item.startMs,
					item.endMs,
				),
		);
		if (matchingSurgeryBlock) {
			advisories.push(
				`ตรงกับช่วงกันเวลาผ่าตัด (${matchingSurgeryBlock.rangeLabel}) — รองรับเคสผ่าตัด/ทันตกรรม`,
			);
		}
	}

	const extraOpenSlot = dayExceptions.find(
		(item) =>
			item.exception.exceptionType === "EXTRA_OPEN_SLOT" &&
			candidateStartMs >= item.startMs &&
			candidateEndMs <= item.endMs,
	);
	if (extraOpenSlot) {
		advisories.push(`ตรงกับช่วงเปิดรับนัดเพิ่มพิเศษ (${extraOpenSlot.rangeLabel})`);
	}

	// 4. Clinic-level double-booking check (single clinic slot)
	const slotConflict = ctx
		? ctx.activeAppointments.find(
				(item) =>
					item.appointment.appointmentId !== input.ignoreAppointmentId &&
					intervalsOverlap(
						input.startMinuteOfDay,
						input.endMinuteOfDay,
						item.startMinute,
						item.endMinute,
					),
			)?.appointment
		: input.appointments.find((apt) => {
				if (apt.appointmentId === input.ignoreAppointmentId) return false;
				if (!ACTIVE_CONFLICT_STATUSES.has(apt.bookingStatus)) return false;
				if (apt.appointmentDate !== input.appointmentDate) return false;
				return intervalsOverlap(
					input.startMinuteOfDay,
					input.endMinuteOfDay,
					getBangkokMinuteOfDay(apt.scheduledStartAt),
					getBangkokMinuteOfDay(apt.scheduledEndAt),
				);
			});
	if (slotConflict) {
		hardConflicts.push({
			code: "SLOT_OVERLAP",
			message: `มีนัดซ้อนกับ ${slotConflict.petName} (${slotConflict.appointmentNumber})`,
		});
	}

	// 5. Same Pet overlap check
	if (input.petId !== null) {
		const petConflict = ctx
			? ctx.activeAppointments.find(
					(item) =>
						item.appointment.appointmentId !== input.ignoreAppointmentId &&
						item.appointment.petId === input.petId &&
						intervalsOverlap(
							input.startMinuteOfDay,
							input.endMinuteOfDay,
							item.startMinute,
							item.endMinute,
						),
				)?.appointment
			: input.appointments.find((apt) => {
					if (apt.appointmentId === input.ignoreAppointmentId) return false;
					if (!ACTIVE_CONFLICT_STATUSES.has(apt.bookingStatus)) return false;
					if (apt.petId !== input.petId) return false;
					if (apt.appointmentDate !== input.appointmentDate) return false;
					return intervalsOverlap(
						input.startMinuteOfDay,
						input.endMinuteOfDay,
						getBangkokMinuteOfDay(apt.scheduledStartAt),
						getBangkokMinuteOfDay(apt.scheduledEndAt),
					);
				});
		if (petConflict) {
			hardConflicts.push({
				code: "PET_OVERLAP",
				message: `สัตว์เลี้ยงมีนัดอื่นในช่วงเวลาเดียวกัน (${petConflict.appointmentNumber})`,
			});
		}
	}

	return {
		isAvailable: hardConflicts.length === 0,
		hardConflicts,
		advisories,
	};
}

export function findNextAvailableSlots(
	input: Omit<
		EvaluateSlotAvailabilityInput,
		"startMinuteOfDay" | "endMinuteOfDay"
	> & {
		durationMinutes: number;
		fromMinuteOfDay?: number;
		startBoundMinute?: number;
		endBoundMinute?: number;
		limit?: number;
	},
): readonly { startMinuteOfDay: number; endMinuteOfDay: number }[] {
	const results: { startMinuteOfDay: number; endMinuteOfDay: number }[] = [];
	const maxResults = input.limit ?? 4;
	const startBound = input.startBoundMinute ?? SLOT_CALENDAR_START_MINUTE;
	const endBound = input.endBoundMinute ?? SLOT_CALENDAR_END_MINUTE;
	const startFrom = Math.max(startBound, input.fromMinuteOfDay ?? startBound);
	const duration = Math.max(15, input.durationMinutes);

	for (
		let candidateStart = startFrom;
		candidateStart + duration <= endBound;
		candidateStart += 15
	) {
		const evaluation = evaluateSlotAvailability({
			...input,
			startMinuteOfDay: candidateStart,
			endMinuteOfDay: candidateStart + duration,
		});
		if (evaluation.isAvailable) {
			results.push({
				startMinuteOfDay: candidateStart,
				endMinuteOfDay: candidateStart + duration,
			});
			if (results.length >= maxResults) {
				break;
			}
		}
	}

	return results;
}

export function findExceptionImpactedAppointments(params: {
	exceptionDate: string;
	startAtIso: string;
	endAtIso: string;
	exceptionType: ClinicScheduleExceptionDto["exceptionType"];
	appointments: readonly AppointmentItemDto[];
}): readonly AppointmentItemDto[] {
	if (params.exceptionType === "EXTRA_OPEN_SLOT") {
		return [];
	}

	const excStartMs = Date.parse(params.startAtIso);
	const excEndMs = Date.parse(params.endAtIso);

	return params.appointments.filter((apt) => {
		if (!ACTIVE_CONFLICT_STATUSES.has(apt.bookingStatus)) return false;
		if (apt.appointmentDate !== params.exceptionDate) return false;
		if (
			params.exceptionType === "SURGERY_BLOCK" &&
			SURGERY_BLOCK_COMPATIBLE_APPOINTMENT_TYPES.has(apt.appointmentType)
		) {
			return false;
		}
		return timestampIntervalsOverlap(
			excStartMs,
			excEndMs,
			Date.parse(apt.scheduledStartAt),
			Date.parse(apt.scheduledEndAt),
		);
	});
}

export type ScheduleExceptionConflictCode =
	| "INVALID_RANGE"
	| "CLINIC_CLOSED"
	| "OUTSIDE_BUSINESS_HOURS"
	| "EXCEPTION_OVERLAP"
	| "APPOINTMENT_COLLISION";

export interface EvaluateScheduleExceptionInput {
	exceptionType: ScheduleExceptionTypeDto;
	exceptionDate: string;
	startMinuteOfDay: number;
	endMinuteOfDay: number;
	businessHours: readonly ClinicBusinessHourDto[] | undefined;
	closures: readonly ClinicClosureDto[];
	scheduleExceptions: readonly ClinicScheduleExceptionDto[];
	appointments: readonly AppointmentItemDto[];
}

export interface ScheduleExceptionEvaluation {
	readonly canSave: boolean;
	readonly conflicts: readonly {
		readonly code: ScheduleExceptionConflictCode;
		readonly message: string;
	}[];
	readonly advisories: readonly string[];
	readonly overlappingExceptions: readonly ClinicScheduleExceptionDto[];
	readonly impactedAppointments: readonly AppointmentItemDto[];
	readonly clinicClosure: ClinicClosureDto | null;
	readonly businessIntervals: readonly {
		readonly startMinute: number;
		readonly endMinute: number;
	}[];
}

function formatBusinessSessionsLabel(
	intervals: readonly { startMinute: number; endMinute: number }[],
): string {
	if (intervals.length === 0) return "ปิดทำการทั้งวัน";
	return intervals
		.map(
			(session) =>
				`${formatMinutesToHhMm(session.startMinute)}–${formatMinutesToHhMm(session.endMinute)}`,
		)
		.join(", ");
}

/**
 * Pure clinic schedule exception rule evaluator shared across the Sheet Form UI and Mock Store invariant guards.
 */
export function evaluateScheduleExceptionCandidate(
	input: EvaluateScheduleExceptionInput,
): ScheduleExceptionEvaluation {
	const conflicts: { code: ScheduleExceptionConflictCode; message: string }[] =
		[];
	const advisories: string[] = [];

	const businessIntervals =
		input.businessHours !== undefined
			? getClinicBusinessIntervalsForDate(
					input.exceptionDate,
					input.businessHours,
				)
			: [];

	if (input.endMinuteOfDay <= input.startMinuteOfDay) {
		conflicts.push({
			code: "INVALID_RANGE",
			message: "เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น",
		});
		return {
			canSave: false,
			conflicts,
			advisories,
			overlappingExceptions: [],
			impactedAppointments: [],
			clinicClosure: null,
			businessIntervals,
		};
	}

	const startAtIso = buildBangkokIsoDateTime(
		input.exceptionDate,
		input.startMinuteOfDay,
	);
	const endAtIso = buildBangkokIsoDateTime(
		input.exceptionDate,
		input.endMinuteOfDay,
	);
	const candidateStartMs = Date.parse(startAtIso);
	const candidateEndMs = Date.parse(endAtIso);

	const closures = getClinicClosuresForDate(
		input.exceptionDate,
		input.closures,
	);
	const clinicClosure =
		closures.find((closure) =>
			timestampIntervalsOverlap(
				candidateStartMs,
				candidateEndMs,
				Date.parse(closure.startAt),
				Date.parse(closure.endAt),
			),
		) ?? null;

	if (clinicClosure) {
		conflicts.push({
			code: "CLINIC_CLOSED",
			message: `คลินิกปิดทำการ: ${clinicClosure.closureName}`,
		});
	}

	const hasBusinessHours = input.businessHours !== undefined;
	const fitsBusinessHours = hasBusinessHours
		? businessIntervals.some(
				(session) =>
					input.startMinuteOfDay >= session.startMinute &&
					input.endMinuteOfDay <= session.endMinute,
			)
		: true;
	const sessionLabel = formatBusinessSessionsLabel(businessIntervals);

	if (hasBusinessHours && !fitsBusinessHours) {
		if (input.exceptionType === "EXTRA_OPEN_SLOT") {
			conflicts.push({
				code: "OUTSIDE_BUSINESS_HOURS",
				message:
					businessIntervals.length === 0
						? "ไม่สามารถเปิดรับนัดพิเศษในวันหยุดประจำสัปดาห์ของคลินิกได้"
						: `การเปิดรับนัดพิเศษต้องอยู่ภายในเวลาทำการคลินิก (${sessionLabel})`,
			});
		} else if (businessIntervals.length === 0) {
			conflicts.push({
				code: "OUTSIDE_BUSINESS_HOURS",
				message: "วันที่เลือกเป็นวันหยุดประจำสัปดาห์ของคลินิก",
			});
		} else {
			advisories.push(
				`ช่วงเวลาที่เลือกบางส่วนหรือทั้งหมดอยู่นอกเวลาทำการคลินิก (${sessionLabel})`,
			);
		}
	}

	const overlappingExceptions = getClinicExceptionsForDate(
		input.exceptionDate,
		input.scheduleExceptions,
	).filter((exc) =>
		timestampIntervalsOverlap(
			candidateStartMs,
			candidateEndMs,
			Date.parse(exc.startAt),
			Date.parse(exc.endAt),
		),
	);
	if (overlappingExceptions.length > 0) {
		const firstExc = overlappingExceptions[0];
		if (firstExc) {
			const excRange = `${formatMinutesToHhMm(getBangkokMinuteOfDay(firstExc.startAt))}–${formatMinutesToHhMm(getBangkokMinuteOfDay(firstExc.endAt))} น.`;
			conflicts.push({
				code: "EXCEPTION_OVERLAP",
				message: `ซ้อนทับกับรายการ "${SCHEDULE_EXCEPTION_TYPE_LABEL_MAP[firstExc.exceptionType]}" (${excRange}) — กรุณายกเลิกรายการเดิมหรือปรับช่วงเวลา`,
			});
		}
	}

	const impactedAppointments = findExceptionImpactedAppointments({
		exceptionDate: input.exceptionDate,
		startAtIso,
		endAtIso,
		exceptionType: input.exceptionType,
		appointments: input.appointments,
	});
	if (impactedAppointments.length > 0) {
		conflicts.push({
			code: "APPOINTMENT_COLLISION",
			message: `พบ ${impactedAppointments.length} นัดหมายเดิมที่ทับซ้อนในช่วงเวลานี้ — กรุณาเลื่อนหรือยกเลิกนัดหมายเดิมก่อน`,
		});
	}

	if (input.exceptionType === "SURGERY_BLOCK") {
		const compatibleSurgeryCount = input.appointments.filter(
			(apt) =>
				ACTIVE_CONFLICT_STATUSES.has(apt.bookingStatus) &&
				apt.appointmentDate === input.exceptionDate &&
				SURGERY_BLOCK_COMPATIBLE_APPOINTMENT_TYPES.has(apt.appointmentType) &&
				timestampIntervalsOverlap(
					candidateStartMs,
					candidateEndMs,
					Date.parse(apt.scheduledStartAt),
					Date.parse(apt.scheduledEndAt),
				),
		).length;
		if (compatibleSurgeryCount > 0) {
			advisories.push(
				`มีนัดผ่าตัด/ทันตกรรม ${compatibleSurgeryCount} รายการในช่วงนี้ ซึ่งยังสามารถดำเนินการได้ตามปกติ`,
			);
		}
	}

	return {
		canSave: conflicts.length === 0,
		conflicts,
		advisories,
		overlappingExceptions,
		impactedAppointments,
		clinicClosure,
		businessIntervals,
	};
}
