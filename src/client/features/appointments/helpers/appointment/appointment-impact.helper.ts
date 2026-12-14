import { getScheduleExceptionTypeLabel } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import {
	evaluateSlotAvailability,
	getClinicClosuresForDate,
	getVetExceptionsForDate,
	getVetLeavesForDate,
	SURGERY_BLOCK_COMPATIBLE_APPOINTMENT_TYPES,
} from "#/client/shared/helpers/appointment-slot-availability.helper";
import { getBangkokMinuteOfDay } from "#/client/shared/helpers/bangkok-time.helper";
import type { AppointmentCancellationTypeDto } from "#/shared/schemas/appointments/appointment-enums.schema";
import type {
	AppointmentItemDto,
	AppointmentVetSummaryDto,
} from "#/shared/schemas/appointments/appointment-responses.schema";
import type {
	ClinicBusinessHourDto,
	ClinicClosureDto,
} from "#/shared/schemas/core/core-responses.schema";
import type { EmployeeLeaveTypeDto } from "#/shared/schemas/employees/employee-enums.schema";
import type {
	VetApprovedLeaveDto,
	VeterinarianScheduleExceptionDto,
	VetWorkScheduleDto,
} from "#/shared/schemas/employees/employee-responses.schema";

export type AppointmentImpactKind =
	| "CLINIC_CLOSURE"
	| "VET_LEAVE"
	| "SCHEDULE_BLOCK";

export interface ReplacementVetOption {
	readonly veterinarianId: number;
	readonly fullName: string;
	readonly shortName: string;
	readonly specialty: string;
}

export interface ImpactedAppointmentItem {
	readonly appointment: AppointmentItemDto;
	readonly impactKind: AppointmentImpactKind;
	readonly conflictTitle: string;
	readonly conflictReason: string;
	readonly suggestedCancellationType: AppointmentCancellationTypeDto;
	readonly defaultCancelReason: string;
	readonly availableReplacementVets: readonly ReplacementVetOption[];
}

function getLeaveTypeLabel(leaveType: EmployeeLeaveTypeDto): string {
	switch (leaveType) {
		case "SICK_LEAVE":
			return "ลาป่วย";
		case "PERSONAL_LEAVE":
			return "ลากิจ";
		case "ANNUAL_LEAVE":
			return "ลาพักร้อน";
		case "OTHER":
			return "ลางาน";
	}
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

function findAvailableReplacementVets(params: {
	appointment: AppointmentItemDto;
	vets: readonly AppointmentVetSummaryDto[];
	businessHours: readonly ClinicBusinessHourDto[];
	closures: readonly ClinicClosureDto[];
	workSchedules: readonly VetWorkScheduleDto[];
	approvedLeaves: readonly VetApprovedLeaveDto[];
	scheduleExceptions: readonly VeterinarianScheduleExceptionDto[];
	appointments: readonly AppointmentItemDto[];
}): readonly ReplacementVetOption[] {
	const { appointment } = params;
	const startMinuteOfDay = getBangkokMinuteOfDay(appointment.scheduledStartAt);
	const endMinuteOfDay = getBangkokMinuteOfDay(appointment.scheduledEndAt);
	if (endMinuteOfDay <= startMinuteOfDay) {
		return [];
	}

	const candidates: ReplacementVetOption[] = [];
	for (const vet of params.vets) {
		if (vet.status !== "ACTIVE") continue;
		if (vet.employeeId === appointment.veterinarianId) continue;

		const evaluation = evaluateSlotAvailability({
			appointmentDate: appointment.appointmentDate,
			startMinuteOfDay,
			endMinuteOfDay,
			veterinarianId: vet.employeeId,
			petId: appointment.petId,
			petStatus: appointment.petStatus,
			appointmentType: appointment.appointmentType,
			ignoreAppointmentId: appointment.appointmentId,
			businessHours: params.businessHours,
			closures: params.closures,
			workSchedules: params.workSchedules,
			approvedLeaves: params.approvedLeaves,
			scheduleExceptions: params.scheduleExceptions,
			appointments: params.appointments,
		});

		if (evaluation.isAvailable) {
			candidates.push({
				veterinarianId: vet.employeeId,
				fullName: vet.fullName,
				shortName: vet.shortName,
				specialty: vet.specialty,
			});
		}
	}

	return candidates;
}

export function findAllImpactedAppointments(params: {
	todayIso: string;
	appointments: readonly AppointmentItemDto[];
	vets: readonly AppointmentVetSummaryDto[];
	businessHours: readonly ClinicBusinessHourDto[];
	closures: readonly ClinicClosureDto[];
	workSchedules: readonly VetWorkScheduleDto[];
	approvedLeaves: readonly VetApprovedLeaveDto[];
	scheduleExceptions: readonly VeterinarianScheduleExceptionDto[];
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
				availableReplacementVets: [],
			});
			continue;
		}

		if (appointment.veterinarianId === null) {
			continue;
		}

		const vetLeaves = getVetLeavesForDate(
			appointment.veterinarianId,
			appointment.appointmentDate,
			params.approvedLeaves,
		);
		const matchingLeave = vetLeaves.find((leave) =>
			timestampsOverlap(
				aptStartMs,
				aptEndMs,
				Date.parse(leave.startAt),
				Date.parse(leave.endAt),
			),
		);
		if (matchingLeave) {
			const leaveLabel = getLeaveTypeLabel(matchingLeave.leaveType);
			const replacementVets = findAvailableReplacementVets({
				appointment,
				vets: params.vets,
				businessHours: params.businessHours,
				closures: params.closures,
				workSchedules: params.workSchedules,
				approvedLeaves: params.approvedLeaves,
				scheduleExceptions: params.scheduleExceptions,
				appointments: params.appointments,
			});

			impacted.push({
				appointment,
				impactKind: "VET_LEAVE",
				conflictTitle: `สัตวแพทย์${leaveLabel}ที่อนุมัติแล้ว`,
				conflictReason:
					matchingLeave.reason ??
					"สัตวแพทย์ประจำเคสไม่สะดวกออกตรวจในช่วงเวลาดังกล่าว",
				suggestedCancellationType: "VET_UNAVAILABLE",
				defaultCancelReason: matchingLeave.reason
					? `สัตวแพทย์${leaveLabel} (${matchingLeave.reason})`
					: `สัตวแพทย์${leaveLabel}ในช่วงเวลานัด`,
				availableReplacementVets: replacementVets,
			});
			continue;
		}

		const vetExceptions = getVetExceptionsForDate(
			appointment.veterinarianId,
			appointment.appointmentDate,
			params.scheduleExceptions,
		);
		const blockingException = vetExceptions.find((exc) => {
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
			const replacementVets = findAvailableReplacementVets({
				appointment,
				vets: params.vets,
				businessHours: params.businessHours,
				closures: params.closures,
				workSchedules: params.workSchedules,
				approvedLeaves: params.approvedLeaves,
				scheduleExceptions: params.scheduleExceptions,
				appointments: params.appointments,
			});

			impacted.push({
				appointment,
				impactKind: "SCHEDULE_BLOCK",
				conflictTitle: `ชน${typeLabel}`,
				conflictReason:
					blockingException.reason ??
					"ตารางเวลาสัตวแพทย์ถูกกันช่วงเวลาพิเศษทับซ้อนกับนัดหมายนี้",
				suggestedCancellationType: "VET_UNAVAILABLE",
				defaultCancelReason: blockingException.reason
					? `${typeLabel}: ${blockingException.reason}`
					: `${typeLabel}ของสัตวแพทย์`,
				availableReplacementVets: replacementVets,
			});
		}
	}

	return impacted;
}
