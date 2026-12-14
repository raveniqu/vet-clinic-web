import { z } from "zod";
import {
	employeeLeaveStatusSchema,
	employeeLeaveTypeSchema,
	employeeRecordStatusSchema,
	employeeWorkScheduleTypeSchema,
	scheduleExceptionStatusSchema,
	scheduleExceptionTypeSchema,
} from "./employee-enums.schema";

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

export const veterinarianScheduleExceptionSchema = z.object({
	scheduleExceptionId: z.int().positive(),
	veterinarianId: z.int().positive(),
	exceptionType: scheduleExceptionTypeSchema,
	exceptionDate: z.iso.date(),
	startAt: z.iso.datetime({ offset: true }),
	endAt: z.iso.datetime({ offset: true }),
	reason: z.string().nullable(),
	status: scheduleExceptionStatusSchema,
	createdAt: z.iso.datetime({ offset: true }),
	updatedAt: z.iso.datetime({ offset: true }),
	createdByName: z.string().trim().min(1),
});
export type VeterinarianScheduleExceptionDto = z.infer<
	typeof veterinarianScheduleExceptionSchema
>;

export const vetWorkloadItemSchema = z.object({
	veterinarianId: z.int().positive(),
	fullName: z.string(),
	shortName: z.string(),
	specialty: z.string(),
	inServiceCount: z.number(),
	waitingCount: z.number(),
	workloadSummary: z.string(),
});
export type VetWorkloadItemDto = z.infer<typeof vetWorkloadItemSchema>;
