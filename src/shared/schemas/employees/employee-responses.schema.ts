import { z } from "zod";
import {
	employeeLeaveStatusSchema,
	employeeLeaveTypeSchema,
	employeeRecordStatusSchema,
	employeeRoleSchema,
	employeeStatusSchema,
	employeeWorkScheduleTypeSchema,
	vetLicenseClassSchema,
	vetLicenseStatusSchema,
} from "./employee-enums.schema";

export const employeeRecordSchema = z.object({
	employeeId: z.int().positive(),
	prefix: z.string().trim().max(30).nullable(),
	firstName: z.string().trim().min(1).max(150).nullable(),
	lastName: z.string().trim().min(1).max(150).nullable(),
	nickname: z.string().trim().max(100).nullable(),
	fullName: z.string().trim().min(1).max(200),
	shortName: z.string().trim().min(1).max(100),
	role: employeeRoleSchema,
	roleLabel: z.string().trim().min(1).max(100),
	phoneNumber: z.string().trim().min(1).max(30).nullable(),
	username: z.string().trim().min(1).max(255),
	status: employeeStatusSchema,
	createdAt: z.iso.datetime({ offset: true }),
	updatedAt: z.iso.datetime({ offset: true }),
	deletedAt: z.iso.datetime({ offset: true }).nullable(),
});
export type EmployeeRecordDto = z.infer<typeof employeeRecordSchema>;

export const vetLicenseSchema = z.object({
	vetLicenseId: z.int().positive(),
	employeeId: z.int().positive(),
	licenseNumber: z.string().trim().min(1).max(50),
	licenseClass: vetLicenseClassSchema,
	issuedDate: z.iso.date(),
	expiryDate: z.iso.date(),
	licenseStatus: vetLicenseStatusSchema,
	documentFileUrl: z.string().nullable(),
	notes: z.string().nullable(),
});
export type VetLicenseDto = z.infer<typeof vetLicenseSchema>;

export const vetWorkScheduleSchema = z.object({
	scheduleId: z.int().positive(),
	employeeId: z.int().positive(),
	scheduleType: employeeWorkScheduleTypeSchema,
	dayOfWeek: z.int().min(1).max(7).nullable(),
	workDate: z.iso.date().nullable(),
	startTime: z.string().regex(/^\d{2}:\d{2}$/),
	endTime: z.string().regex(/^\d{2}:\d{2}$/),
	effectiveFrom: z.iso.date().nullable(),
	effectiveTo: z.iso.date().nullable(),
	status: employeeRecordStatusSchema,
	notes: z.string().nullable(),
});
export type VetWorkScheduleDto = z.infer<typeof vetWorkScheduleSchema>;

export const vetApprovedLeaveSchema = z.object({
	leaveId: z.int().positive(),
	employeeId: z.int().positive(),
	leaveType: employeeLeaveTypeSchema,
	startAt: z.iso.datetime({ offset: true }),
	endAt: z.iso.datetime({ offset: true }),
	reason: z.string().nullable(),
	leaveStatus: employeeLeaveStatusSchema,
});
export type VetApprovedLeaveDto = z.infer<typeof vetApprovedLeaveSchema>;

export const staffLeaveRecordSchema = vetApprovedLeaveSchema.extend({
	reviewedBy: z.int().positive().nullable(),
	reviewedAt: z.iso.datetime({ offset: true }).nullable(),
	reviewNotes: z.string().nullable(),
});
export type StaffLeaveRecordDto = z.infer<typeof staffLeaveRecordSchema>;

export const vetWorkloadItemSchema = z.object({
	veterinarianId: z.int().positive(),
	fullName: z.string(),
	shortName: z.string(),
	licenseNumber: z.string().nullable(),
	inServiceCount: z.number(),
	waitingCount: z.number(),
	workloadSummary: z.string(),
});
export type VetWorkloadItemDto = z.infer<typeof vetWorkloadItemSchema>;

export const employeeRosterSnapshotSchema = z.object({
	employees: z.array(employeeRecordSchema),
	vetLicenses: z.array(vetLicenseSchema),
	workSchedules: z.array(vetWorkScheduleSchema),
	staffLeaves: z.array(staffLeaveRecordSchema),
});
export type EmployeeRosterSnapshotDto = z.infer<
	typeof employeeRosterSnapshotSchema
>;
