import { z } from "zod";

export const EMPLOYEE_CODE_MAX_LENGTH = 30;
export const EMPLOYEE_CODE_PATTERN = /^EMP-[0-9]{6}-[A-Z]{2}[0-9]{4,}$/;

export const employeeCodeSchema = z
	.string()
	.trim()
	.max(EMPLOYEE_CODE_MAX_LENGTH)
	.regex(EMPLOYEE_CODE_PATTERN);
export type EmployeeCodeDto = z.infer<typeof employeeCodeSchema>;

export const employeeRoleSchema = z.enum([
	"RECEPTIONIST",
	"VET_ASSISTANT",
	"VETERINARIAN",
	"CLINIC_OWNER",
]);
export type EmployeeRoleDto = z.infer<typeof employeeRoleSchema>;

export const employeeStatusSchema = z.enum(["ACTIVE", "INACTIVE", "RESIGNED"]);
export type EmployeeStatusDto = z.infer<typeof employeeStatusSchema>;

export const vetLicenseClassSchema = z.enum([
	"FIRST_CLASS",
	"TEMPORARY",
	"OTHER",
]);
export type VetLicenseClassDto = z.infer<typeof vetLicenseClassSchema>;

export const vetLicenseStatusSchema = z.enum([
	"ACTIVE",
	"EXPIRED",
	"SUSPENDED",
]);
export type VetLicenseStatusDto = z.infer<typeof vetLicenseStatusSchema>;

export const scheduleExceptionTypeSchema = z.enum([
	"SURGERY_BLOCK",
	"EMERGENCY_BUFFER",
	"BREAK",
	"NO_BOOKING_SLOT",
	"EXTRA_OPEN_SLOT",
]);
export type ScheduleExceptionTypeDto = z.infer<
	typeof scheduleExceptionTypeSchema
>;

export const scheduleExceptionStatusSchema = z.enum(["ACTIVE", "CANCELLED"]);
export type ScheduleExceptionStatusDto = z.infer<
	typeof scheduleExceptionStatusSchema
>;

export const employeeWorkScheduleTypeSchema = z.enum([
	"RECURRING_WEEKLY",
	"SPECIFIC_DATE",
]);
export type EmployeeWorkScheduleTypeDto = z.infer<
	typeof employeeWorkScheduleTypeSchema
>;

export const employeeLeaveTypeSchema = z.enum([
	"SICK_LEAVE",
	"PERSONAL_LEAVE",
	"ANNUAL_LEAVE",
	"OTHER",
]);
export type EmployeeLeaveTypeDto = z.infer<typeof employeeLeaveTypeSchema>;

export const employeeLeaveStatusSchema = z.enum([
	"PENDING",
	"APPROVED",
	"REJECTED",
	"CANCELLED",
]);
export type EmployeeLeaveStatusDto = z.infer<typeof employeeLeaveStatusSchema>;

export const employeeRecordStatusSchema = z.enum(["ACTIVE", "INACTIVE"]);
export type EmployeeRecordStatusDto = z.infer<
	typeof employeeRecordStatusSchema
>;
