import { buildBangkokIsoDateTime } from "#/client/shared/helpers/bangkok-time.helper";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type { AppointmentVetSummaryDto } from "#/shared/schemas/appointments/appointment-responses.schema";
import type {
	EmployeeRecordDto,
	EmployeeRosterSnapshotDto,
	StaffLeaveRecordDto,
	VetLicenseDto,
	VetWorkScheduleDto,
} from "#/shared/schemas/employees/employee-responses.schema";
import type { QueueVetSummaryDto } from "#/shared/schemas/queues/queue-responses.schema";

export const OWNER_ACTOR_DISPLAY_NAME = "น.สพ. สมศักดิ์ ใจดี";

function addDaysToIsoDate(isoDate: string, deltaDays: number): string {
	const [year, month, day] = isoDate.split("-").map(Number);
	const utc = new Date(Date.UTC(year, month - 1, day + deltaDays));
	const y = String(utc.getUTCFullYear()).padStart(4, "0");
	const m = String(utc.getUTCMonth() + 1).padStart(2, "0");
	const d = String(utc.getUTCDate()).padStart(2, "0");
	return `${y}-${m}-${d}`;
}

export const SEED_OWNER_EMPLOYEE: EmployeeRecordDto = {
	employeeId: 1,
	prefix: "น.สพ.",
	firstName: "สมศักดิ์",
	lastName: "ใจดี",
	nickname: "หมอสมศักดิ์",
	fullName: OWNER_ACTOR_DISPLAY_NAME,
	shortName: "หมอสมศักดิ์",
	role: "CLINIC_OWNER",
	roleLabel: "เจ้าของคลินิก",
	phoneNumber: "0819001122",
	username: "somsak.jaidee",
	status: "ACTIVE",
	createdAt: "2026-01-01T08:00:00+07:00",
	updatedAt: "2026-12-01T08:00:00+07:00",
	deletedAt: null,
};

export const SEED_EMPLOYEES: readonly EmployeeRecordDto[] = [
	SEED_OWNER_EMPLOYEE,
];

export const SEED_VET_LICENSES: readonly VetLicenseDto[] = [
	{
		vetLicenseId: 1,
		employeeId: SEED_OWNER_EMPLOYEE.employeeId,
		licenseNumber: "สพ.ว. 01-1234/2562",
		licenseClass: "FIRST_CLASS",
		issuedDate: "2022-01-15",
		expiryDate: "2027-01-14",
		licenseStatus: "ACTIVE",
		documentFileUrl: null,
		notes: "ใบอนุญาตประกอบวิชาชีพการสัตวแพทย์ชั้นหนึ่ง (เจ้าของคลินิก)",
	},
];

export function buildSeedEmployeeWorkSchedules(
	_todayIso = getTodayBangkokIsoDate(),
): readonly VetWorkScheduleDto[] {
	return [1, 2, 3, 4, 5, 6, 7].map((dow) => ({
		scheduleId: dow,
		employeeId: SEED_OWNER_EMPLOYEE.employeeId,
		scheduleType: "RECURRING_WEEKLY" as const,
		dayOfWeek: dow,
		workDate: null,
		startTime: "09:00",
		endTime: dow === 7 ? "18:00" : "20:00",
		effectiveFrom: "2026-01-01",
		effectiveTo: null,
		status: "ACTIVE" as const,
		notes: "เวรตรวจรักษาประจำสัปดาห์ (เจ้าของคลินิก)",
	}));
}

export function buildSeedEmployeeStaffLeaves(
	todayIso = getTodayBangkokIsoDate(),
): readonly StaffLeaveRecordDto[] {
	const tomorrowIso = addDaysToIsoDate(todayIso, 1);
	const nextWeekPlusTwoIso = addDaysToIsoDate(todayIso, 9);
	return [
		{
			leaveId: 1,
			employeeId: SEED_OWNER_EMPLOYEE.employeeId,
			leaveType: "PERSONAL_LEAVE",
			startAt: buildBangkokIsoDateTime(tomorrowIso, 13 * 60),
			endAt: buildBangkokIsoDateTime(tomorrowIso, 20 * 60),
			reason: "ประชุมสัตวแพทยสภาและอบรมวิชาการ (ช่วงบ่าย)",
			leaveStatus: "APPROVED",
			reviewedBy: SEED_OWNER_EMPLOYEE.employeeId,
			reviewedAt: buildBangkokIsoDateTime(todayIso, 8 * 60 + 30),
			reviewNotes: "อนุมัติล่วงหน้า — แจ้งเลื่อนนัดช่วงบ่ายวันพรุ่งนี้",
		},
		{
			leaveId: 2,
			employeeId: SEED_OWNER_EMPLOYEE.employeeId,
			leaveType: "ANNUAL_LEAVE",
			startAt: buildBangkokIsoDateTime(nextWeekPlusTwoIso, 9 * 60),
			endAt: buildBangkokIsoDateTime(nextWeekPlusTwoIso, 13 * 60),
			reason: "คำขอลาพักช่วงเช้า (รออนุมัติ)",
			leaveStatus: "PENDING",
			reviewedBy: null,
			reviewedAt: null,
			reviewNotes: null,
		},
	];
}

export function toAppointmentVetSummary(
	employee: EmployeeRecordDto,
): AppointmentVetSummaryDto {
	const activeLicense = SEED_VET_LICENSES.find(
		(lic) =>
			lic.employeeId === employee.employeeId && lic.licenseStatus === "ACTIVE",
	);
	return {
		employeeId: employee.employeeId,
		fullName: employee.fullName,
		shortName: employee.shortName,
		role: employee.role === "CLINIC_OWNER" ? "CLINIC_OWNER" : "VETERINARIAN",
		licenseNumber: activeLicense?.licenseNumber ?? null,
		status: employee.status,
	};
}

export function toQueueVetSummary(
	employee: EmployeeRecordDto,
): QueueVetSummaryDto {
	const activeLicense = SEED_VET_LICENSES.find(
		(lic) =>
			lic.employeeId === employee.employeeId && lic.licenseStatus === "ACTIVE",
	);
	return {
		employeeId: employee.employeeId,
		fullName: employee.fullName,
		shortName: employee.shortName,
		licenseNumber: activeLicense?.licenseNumber ?? null,
		status: employee.status,
	};
}

export function createInitialEmployeeRosterSnapshot(
	todayIso = getTodayBangkokIsoDate(),
): EmployeeRosterSnapshotDto {
	return {
		employees: [...SEED_EMPLOYEES],
		vetLicenses: [...SEED_VET_LICENSES],
		workSchedules: [...buildSeedEmployeeWorkSchedules(todayIso)],
		staffLeaves: [...buildSeedEmployeeStaffLeaves(todayIso)],
	};
}
