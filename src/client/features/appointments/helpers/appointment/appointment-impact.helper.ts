import { formatThaiWeekdayShort } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import { getScheduleExceptionTypeLabel } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import type {
	AppointmentImpactedFilterCriteria,
	AppointmentImpactedItemView,
	ImpactedAppointmentDateGroup,
} from "#/client/features/appointments/models/appointment/appointment-impacted.model";
import {
	evaluateSlotAvailability,
	getClinicClosuresForDate,
	getVetExceptionsForDate,
	getVetLeavesForDate,
	SURGERY_BLOCK_COMPATIBLE_APPOINTMENT_TYPES,
} from "#/client/shared/helpers/appointment-slot-availability.helper";
import {
	addDaysToIsoDate,
	getBangkokMinuteOfDay,
} from "#/client/shared/helpers/bangkok-time.helper";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import type { AppointmentCancellationTypeDto } from "#/shared/schemas/appointments/appointment-enums.schema";
import type {
	AppointmentItemDto,
	AppointmentVetSummaryDto,
	VeterinarianScheduleExceptionDto,
} from "#/shared/schemas/appointments/appointment-responses.schema";
import type {
	ClinicBusinessHourDto,
	ClinicClosureDto,
} from "#/shared/schemas/core/core-responses.schema";
import type { EmployeeLeaveTypeDto } from "#/shared/schemas/employees/employee-enums.schema";
import type {
	VetApprovedLeaveDto,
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
	readonly licenseNumber: string | null;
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
	businessHours: readonly ClinicBusinessHourDto[] | undefined;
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
				licenseNumber: vet.licenseNumber,
			});
		}
	}

	return candidates;
}

export function findAllImpactedAppointments(params: {
	todayIso: string;
	appointments: readonly AppointmentItemDto[];
	vets: readonly AppointmentVetSummaryDto[];
	businessHours: readonly ClinicBusinessHourDto[] | undefined;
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

export function getImpactedCauseLabel(kind: AppointmentImpactKind): string {
	switch (kind) {
		case "CLINIC_CLOSURE":
			return "คลินิกปิดทำการ";
		case "VET_LEAVE":
			return "สัตวแพทย์ลางาน";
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
	} else if (filters.causeFilter === "VET_DISRUPTION") {
		if (
			item.impactKind !== "VET_LEAVE" &&
			item.impactKind !== "SCHEDULE_BLOCK"
		) {
			return false;
		}
	}

	if (filters.pdpaPhoneOnly && item.appointment.ownerAppointmentConsent) {
		return false;
	}

	if (
		filters.vetFilter !== "ALL" &&
		item.appointment.veterinarianId !== filters.vetFilter
	) {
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
