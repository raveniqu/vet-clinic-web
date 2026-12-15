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
	ScheduleExceptionTypeDto,
} from "#/shared/schemas/appointments/appointment-enums.schema";
import type {
	AppointmentItemDto,
	VeterinarianScheduleExceptionDto,
} from "#/shared/schemas/appointments/appointment-responses.schema";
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
	const dayStartMs = Date.parse(`${isoDate}T00:00:00.000+07:00`);
	const dayEndMs = Date.parse(`${isoDate}T23:59:59.999+07:00`);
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
