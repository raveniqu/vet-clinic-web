import {
	buildBangkokIsoDateTime,
	formatMinutesToHhMm,
	getBangkokMinuteOfDay,
	getIsoDayOfWeek,
	parseHhMmToMinutes,
} from "#/client/shared/helpers/bangkok-time.helper";
import type {
	AppointmentBookingStatusDto,
	AppointmentTypeDto,
} from "#/shared/schemas/appointments/appointment-enums.schema";
import type { AppointmentItemDto } from "#/shared/schemas/appointments/appointment-responses.schema";
import type {
	ClinicBusinessHourDto,
	ClinicClosureDto,
} from "#/shared/schemas/core/core-responses.schema";
import type { ScheduleExceptionTypeDto } from "#/shared/schemas/employees/employee-enums.schema";
import type {
	VetApprovedLeaveDto,
	VeterinarianScheduleExceptionDto,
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
				item.status === "ACTIVE" &&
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

export function getClinicClosuresForDate(
	isoDate: string,
	closures: readonly ClinicClosureDto[],
): readonly ClinicClosureDto[] {
	const dayStartMs = Date.parse(buildBangkokIsoDateTime(isoDate, 0));
	const dayEndMs = Date.parse(buildBangkokIsoDateTime(isoDate, 23 * 60 + 59));
	return closures.filter((closure) => {
		if (closure.status !== "SCHEDULED" && closure.status !== "ACTIVE") {
			return false;
		}
		const cStart = Date.parse(closure.startAt);
		const cEnd = Date.parse(closure.endAt);
		return timestampIntervalsOverlap(dayStartMs, dayEndMs, cStart, cEnd);
	});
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
	const dayStartMs = Date.parse(buildBangkokIsoDateTime(isoDate, 0));
	const dayEndMs = Date.parse(buildBangkokIsoDateTime(isoDate, 23 * 60 + 59));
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
	const closures = getClinicClosuresForDate(
		input.appointmentDate,
		input.closures,
	);
	for (const closure of closures) {
		if (
			timestampIntervalsOverlap(
				candidateStartMs,
				candidateEndMs,
				Date.parse(closure.startAt),
				Date.parse(closure.endAt),
			)
		) {
			hardConflicts.push({
				code: "CLINIC_CLOSED",
				message: `คลินิกปิดทำการ: ${closure.closureName}`,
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
