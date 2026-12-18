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
	AppointmentTypeDto,
	ScheduleExceptionTypeDto,
} from "#/shared/schemas/appointments/appointment-enums.schema";
import type {
	AppointmentItemDto,
	VeterinarianScheduleExceptionDto,
} from "#/shared/schemas/appointments/appointment-responses.schema";
import type { ClosureRecurrenceWeekdayDto } from "#/shared/schemas/core/core-enums.schema";
import type {
	ClinicBusinessHourDto,
	ClinicClosureDto,
} from "#/shared/schemas/core/core-responses.schema";
import type {
	VetApprovedLeaveDto,
	VetWorkScheduleDto,
} from "#/shared/schemas/employees/employee-responses.schema";
import type { PetStatusDto } from "#/shared/schemas/pets/pet-enums.schema";

export const SLOT_CALENDAR_START_MINUTE = 8 * 60;
export const SLOT_CALENDAR_END_MINUTE = 21 * 60;

export const ACTIVE_CONFLICT_STATUSES: ReadonlySet<AppointmentBookingStatusDto> =
	new Set(["PENDING_CONFIRMATION", "CONFIRMED", "CHECKED_IN", "IN_SERVICE"]);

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
	| "VET_ON_LEAVE"
	| "VET_EXCEPTION_BLOCK"
	| "VET_NOT_ON_DUTY"
	| "VET_OVERLAP"
	| "NO_AVAILABLE_VET"
	| "PET_OVERLAP";

export interface SlotAvailabilityEvaluation {
	isAvailable: boolean;
	hardConflicts: readonly {
		code: SlotConflictCode;
		message: string;
	}[];
	advisories: readonly string[];
}

export interface EvaluateSlotAvailabilityInput {
	appointmentDate: string;
	startMinuteOfDay: number;
	endMinuteOfDay: number;
	veterinarianId: number | null;
	petId: number | null;
	petStatus?: PetStatusDto | null;
	appointmentType?: AppointmentTypeDto | null;
	ignoreAppointmentId?: number | null;
	businessHours: readonly ClinicBusinessHourDto[];
	closures: readonly ClinicClosureDto[];
	workSchedules: readonly VetWorkScheduleDto[];
	approvedLeaves: readonly VetApprovedLeaveDto[];
	scheduleExceptions: readonly VeterinarianScheduleExceptionDto[];
	appointments: readonly AppointmentItemDto[];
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
		.filter(
			(item) =>
				item.isOpen &&
				item.dayOfWeek === dow &&
				item.effectiveFrom <= isoDate &&
				(item.effectiveTo === null || item.effectiveTo >= isoDate),
		)
		.sort((a, b) => a.sessionNumber - b.sessionNumber)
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

export function getVetDutyIntervalsForDate(
	veterinarianId: number,
	isoDate: string,
	workSchedules: readonly VetWorkScheduleDto[],
): readonly { startMinute: number; endMinute: number; source: string }[] {
	const specific = workSchedules.filter(
		(item) =>
			item.employeeId === veterinarianId &&
			item.status === "ACTIVE" &&
			item.scheduleType === "SPECIFIC_DATE" &&
			item.workDate === isoDate,
	);

	if (specific.length > 0) {
		return specific.map((item) => ({
			startMinute: parseHhMmToMinutes(item.startTime),
			endMinute: parseHhMmToMinutes(item.endTime),
			source: item.notes ?? "เวรระบุวันที่เฉพาะเจาะจง",
		}));
	}

	const dow = getIsoDayOfWeek(isoDate);
	return workSchedules
		.filter(
			(item) =>
				item.employeeId === veterinarianId &&
				item.status === "ACTIVE" &&
				item.scheduleType === "RECURRING_WEEKLY" &&
				item.dayOfWeek === dow &&
				(item.effectiveFrom === null || item.effectiveFrom <= isoDate) &&
				(item.effectiveTo === null || item.effectiveTo >= isoDate),
		)
		.map((item) => ({
			startMinute: parseHhMmToMinutes(item.startTime),
			endMinute: parseHhMmToMinutes(item.endTime),
			source: "เวรประจำสัปดาห์",
		}));
}

export function getVetLeavesForDate(
	veterinarianId: number,
	isoDate: string,
	approvedLeaves: readonly VetApprovedLeaveDto[],
): readonly VetApprovedLeaveDto[] {
	const dayStartMs = Date.parse(`${isoDate}T00:00:00.000+07:00`);
	const dayEndMs = Date.parse(`${isoDate}T23:59:59.999+07:00`);
	return approvedLeaves.filter((leave) => {
		if (
			leave.employeeId !== veterinarianId ||
			leave.leaveStatus !== "APPROVED"
		) {
			return false;
		}
		return timestampIntervalsOverlap(
			dayStartMs,
			dayEndMs,
			Date.parse(leave.startAt),
			Date.parse(leave.endAt),
		);
	});
}

export function getVetExceptionsForDate(
	veterinarianId: number,
	isoDate: string,
	scheduleExceptions: readonly VeterinarianScheduleExceptionDto[],
): readonly VeterinarianScheduleExceptionDto[] {
	return scheduleExceptions
		.filter(
			(exc) =>
				exc.status === "ACTIVE" &&
				exc.veterinarianId === veterinarianId &&
				exc.exceptionDate === isoDate,
		)
		.sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt));
}

function isSurgeryBlockAllowedForType(
	exc: VeterinarianScheduleExceptionDto,
	appointmentType: AppointmentTypeDto | null | undefined,
): boolean {
	return (
		exc.exceptionType === "SURGERY_BLOCK" &&
		appointmentType != null &&
		SURGERY_BLOCK_COMPATIBLE_APPOINTMENT_TYPES.has(appointmentType)
	);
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

	const candidateStartMs = Date.parse(
		buildBangkokIsoDateTime(input.appointmentDate, input.startMinuteOfDay),
	);
	const candidateEndMs = Date.parse(
		buildBangkokIsoDateTime(input.appointmentDate, input.endMinuteOfDay),
	);

	// 1. Clinic Closures
	const closureOccurrences = getClinicClosureOccurrencesForDate(
		input.appointmentDate,
		input.closures,
	);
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

	// 2. Clinic Business Hours
	const businessIntervals = getClinicBusinessIntervalsForDate(
		input.appointmentDate,
		input.businessHours,
	);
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

	// 3. Veterinarian Constraints (if assigned)
	if (input.veterinarianId !== null) {
		const vetLeaves = getVetLeavesForDate(
			input.veterinarianId,
			input.appointmentDate,
			input.approvedLeaves,
		);
		const overlappingLeave = vetLeaves.find((leave) =>
			timestampIntervalsOverlap(
				candidateStartMs,
				candidateEndMs,
				Date.parse(leave.startAt),
				Date.parse(leave.endAt),
			),
		);
		if (overlappingLeave) {
			hardConflicts.push({
				code: "VET_ON_LEAVE",
				message: `สัตวแพทย์ลางานที่อนุมัติแล้ว${overlappingLeave.reason ? `: ${overlappingLeave.reason}` : ""}`,
			});
		}

		const vetExceptions = getVetExceptionsForDate(
			input.veterinarianId,
			input.appointmentDate,
			input.scheduleExceptions,
		);

		const blockingException = vetExceptions.find(
			(exc) =>
				exc.exceptionType !== "EXTRA_OPEN_SLOT" &&
				!isSurgeryBlockAllowedForType(exc, input.appointmentType) &&
				timestampIntervalsOverlap(
					candidateStartMs,
					candidateEndMs,
					Date.parse(exc.startAt),
					Date.parse(exc.endAt),
				),
		);
		if (blockingException) {
			hardConflicts.push({
				code: "VET_EXCEPTION_BLOCK",
				message: `ชนช่วง${SCHEDULE_EXCEPTION_TYPE_LABEL_MAP[blockingException.exceptionType]}${blockingException.reason ? ` (${blockingException.reason})` : ""}`,
			});
		} else {
			const matchingSurgeryBlock = vetExceptions.find(
				(exc) =>
					isSurgeryBlockAllowedForType(exc, input.appointmentType) &&
					timestampIntervalsOverlap(
						candidateStartMs,
						candidateEndMs,
						Date.parse(exc.startAt),
						Date.parse(exc.endAt),
					),
			);
			if (matchingSurgeryBlock) {
				advisories.push(
					`ตรงกับช่วงกันเวลาผ่าตัด (${formatMinutesToHhMm(getBangkokMinuteOfDay(matchingSurgeryBlock.startAt))}–${formatMinutesToHhMm(getBangkokMinuteOfDay(matchingSurgeryBlock.endAt))}) — รองรับเคสผ่าตัด/ทันตกรรม`,
				);
			}
		}

		const extraOpenSlot = vetExceptions.find(
			(exc) =>
				exc.exceptionType === "EXTRA_OPEN_SLOT" &&
				candidateStartMs >= Date.parse(exc.startAt) &&
				candidateEndMs <= Date.parse(exc.endAt),
		);

		const dutyIntervals = getVetDutyIntervalsForDate(
			input.veterinarianId,
			input.appointmentDate,
			input.workSchedules,
		);
		const fitsDutySchedule = dutyIntervals.some(
			(duty) =>
				input.startMinuteOfDay >= duty.startMinute &&
				input.endMinuteOfDay <= duty.endMinute,
		);

		if (!fitsDutySchedule) {
			if (extraOpenSlot) {
				advisories.push(
					`ตรงกับช่วงเปิดรับนัดเพิ่มพิเศษ (${formatMinutesToHhMm(getBangkokMinuteOfDay(extraOpenSlot.startAt))}–${formatMinutesToHhMm(getBangkokMinuteOfDay(extraOpenSlot.endAt))})`,
				);
			} else {
				hardConflicts.push({
					code: "VET_NOT_ON_DUTY",
					message: "สัตวแพทย์ไม่ได้เข้าเวรในช่วงเวลานี้",
				});
			}
		}

		// Vet double-booking check
		const vetConflict = input.appointments.find((apt) => {
			if (apt.appointmentId === input.ignoreAppointmentId) return false;
			if (!ACTIVE_CONFLICT_STATUSES.has(apt.bookingStatus)) return false;
			if (apt.veterinarianId !== input.veterinarianId) return false;
			if (apt.appointmentDate !== input.appointmentDate) return false;
			return intervalsOverlap(
				input.startMinuteOfDay,
				input.endMinuteOfDay,
				getBangkokMinuteOfDay(apt.scheduledStartAt),
				getBangkokMinuteOfDay(apt.scheduledEndAt),
			);
		});
		if (vetConflict) {
			hardConflicts.push({
				code: "VET_OVERLAP",
				message: `สัตวแพทย์มีนัดซ้อนกับ ${vetConflict.petName} (${vetConflict.appointmentNumber})`,
			});
		}
	} else {
		const candidateVetIds = Array.from(
			new Set(
				input.workSchedules
					.filter((item) => item.status === "ACTIVE")
					.map((item) => item.employeeId),
			),
		);
		if (candidateVetIds.length > 0) {
			const hasAvailableVet = candidateVetIds.some(
				(vetId) =>
					evaluateSlotAvailability({
						...input,
						veterinarianId: vetId,
						petId: null,
					}).isAvailable,
			);
			if (!hasAvailableVet) {
				hardConflicts.push({
					code: "NO_AVAILABLE_VET",
					message: "ไม่มีสัตวแพทย์ว่างในช่วงเวลานี้",
				});
			}
		}
		advisories.push(
			"ยังไม่ระบุสัตวแพทย์ — สามารถจัดสรรสัตวแพทย์ภายหลังหรือตอนเช็คอินเข้าคิวได้",
		);
	}

	// 4. Same Pet overlap check (regardless of veterinarian)
	if (input.petId !== null) {
		const petConflict = input.appointments.find((apt) => {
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
		limit?: number;
	},
): readonly { startMinuteOfDay: number; endMinuteOfDay: number }[] {
	const results: { startMinuteOfDay: number; endMinuteOfDay: number }[] = [];
	const maxResults = input.limit ?? 4;
	const startFrom = Math.max(
		SLOT_CALENDAR_START_MINUTE,
		input.fromMinuteOfDay ?? SLOT_CALENDAR_START_MINUTE,
	);
	const duration = Math.max(15, input.durationMinutes);

	for (
		let candidateStart = startFrom;
		candidateStart + duration <= SLOT_CALENDAR_END_MINUTE;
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
	veterinarianId: number;
	exceptionDate: string;
	startAtIso: string;
	endAtIso: string;
	exceptionType: VeterinarianScheduleExceptionDto["exceptionType"];
	appointments: readonly AppointmentItemDto[];
}): readonly AppointmentItemDto[] {
	if (params.exceptionType === "EXTRA_OPEN_SLOT") {
		return [];
	}

	const excStartMs = Date.parse(params.startAtIso);
	const excEndMs = Date.parse(params.endAtIso);

	return params.appointments.filter((apt) => {
		if (!ACTIVE_CONFLICT_STATUSES.has(apt.bookingStatus)) return false;
		if (apt.veterinarianId !== params.veterinarianId) return false;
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
	| "VET_ON_LEAVE"
	| "EXCEPTION_OVERLAP"
	| "APPOINTMENT_COLLISION";

export interface EvaluateScheduleExceptionInput {
	veterinarianId: number;
	exceptionType: ScheduleExceptionTypeDto;
	exceptionDate: string;
	startMinuteOfDay: number;
	endMinuteOfDay: number;
	businessHours: readonly ClinicBusinessHourDto[];
	closures: readonly ClinicClosureDto[];
	workSchedules: readonly VetWorkScheduleDto[];
	approvedLeaves: readonly VetApprovedLeaveDto[];
	scheduleExceptions: readonly VeterinarianScheduleExceptionDto[];
	appointments: readonly AppointmentItemDto[];
}

export interface ScheduleExceptionEvaluation {
	readonly canSave: boolean;
	readonly conflicts: readonly {
		readonly code: ScheduleExceptionConflictCode;
		readonly message: string;
	}[];
	readonly advisories: readonly string[];
	readonly overlappingExceptions: readonly VeterinarianScheduleExceptionDto[];
	readonly impactedAppointments: readonly AppointmentItemDto[];
	readonly clinicClosure: ClinicClosureDto | null;
	readonly overlappingLeaves: readonly VetApprovedLeaveDto[];
	readonly businessIntervals: readonly {
		readonly startMinute: number;
		readonly endMinute: number;
	}[];
	readonly dutyIntervals: readonly {
		readonly startMinute: number;
		readonly endMinute: number;
		readonly source: string;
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
 * Pure schedule exception rule evaluator shared across the Sheet Form UI and Mock Store invariant guards.
 */
export function evaluateScheduleExceptionCandidate(
	input: EvaluateScheduleExceptionInput,
): ScheduleExceptionEvaluation {
	const conflicts: { code: ScheduleExceptionConflictCode; message: string }[] =
		[];
	const advisories: string[] = [];

	const businessIntervals = getClinicBusinessIntervalsForDate(
		input.exceptionDate,
		input.businessHours,
	);
	const dutyIntervals = getVetDutyIntervalsForDate(
		input.veterinarianId,
		input.exceptionDate,
		input.workSchedules,
	);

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
			overlappingLeaves: [],
			businessIntervals,
			dutyIntervals,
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

	const fitsBusinessHours = businessIntervals.some(
		(session) =>
			input.startMinuteOfDay >= session.startMinute &&
			input.endMinuteOfDay <= session.endMinute,
	);
	const sessionLabel = formatBusinessSessionsLabel(businessIntervals);

	if (!fitsBusinessHours) {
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

	const overlappingLeaves = getVetLeavesForDate(
		input.veterinarianId,
		input.exceptionDate,
		input.approvedLeaves,
	).filter((leave) =>
		timestampIntervalsOverlap(
			candidateStartMs,
			candidateEndMs,
			Date.parse(leave.startAt),
			Date.parse(leave.endAt),
		),
	);
	if (overlappingLeaves.length > 0) {
		const firstLeave = overlappingLeaves[0];
		conflicts.push({
			code: "VET_ON_LEAVE",
			message: `สัตวแพทย์มีวันลาที่อนุมัติแล้วในช่วงเวลานี้${firstLeave?.reason ? ` (${firstLeave.reason})` : ""}`,
		});
	}

	const overlappingExceptions = getVetExceptionsForDate(
		input.veterinarianId,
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
		veterinarianId: input.veterinarianId,
		exceptionDate: input.exceptionDate,
		startAtIso,
		endAtIso,
		exceptionType: input.exceptionType,
		appointments: input.appointments,
	});
	if (impactedAppointments.length > 0) {
		conflicts.push({
			code: "APPOINTMENT_COLLISION",
			message: `พบ ${impactedAppointments.length} นัดหมายเดิมที่ทับซ้อนในช่วงเวลานี้ — กรุณาเลื่อน เปลี่ยนสัตวแพทย์ หรือยกเลิกนัดหมายเดิมก่อน`,
		});
	}

	if (input.exceptionType === "EXTRA_OPEN_SLOT") {
		const fitsDutySchedule = dutyIntervals.some(
			(duty) =>
				input.startMinuteOfDay >= duty.startMinute &&
				input.endMinuteOfDay <= duty.endMinute,
		);
		if (fitsDutySchedule) {
			advisories.push(
				"ช่วงเวลานี้อยู่ในเวลาเข้าเวรปกติของสัตวแพทย์อยู่แล้ว ระบบเปิดให้จองนัดได้ตามปกติ",
			);
		}
	} else {
		const overlapsDuty = dutyIntervals.some((duty) =>
			intervalsOverlap(
				input.startMinuteOfDay,
				input.endMinuteOfDay,
				duty.startMinute,
				duty.endMinute,
			),
		);
		if (fitsBusinessHours && !overlapsDuty) {
			advisories.push(
				"ช่วงเวลานี้อยู่นอกเวลาเข้าเวรปกติของสัตวแพทย์ (ระบบไม่อนุญาตให้จองในช่วงนี้อยู่แล้ว)",
			);
		}
		if (input.exceptionType === "SURGERY_BLOCK") {
			const compatibleSurgeryCount = input.appointments.filter(
				(apt) =>
					ACTIVE_CONFLICT_STATUSES.has(apt.bookingStatus) &&
					apt.veterinarianId === input.veterinarianId &&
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
	}

	return {
		canSave: conflicts.length === 0,
		conflicts,
		advisories,
		overlappingExceptions,
		impactedAppointments,
		clinicClosure,
		overlappingLeaves,
		businessIntervals,
		dutyIntervals,
	};
}
