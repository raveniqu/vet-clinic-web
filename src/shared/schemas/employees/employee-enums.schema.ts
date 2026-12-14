import { z } from "zod";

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
